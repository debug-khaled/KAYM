import { Injectable, Inject, Logger, InternalServerErrorException } from '@nestjs/common';
import { productsTable, storeListingsTable, storesTable } from '@workspace/db';
import { inArray, eq } from 'drizzle-orm';
import { openai } from '@workspace/integrations-openai-ai-server';
import type { z } from 'zod';
import type { AiQueryBody } from '@workspace/api-zod';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';
import { HardwareAnalystPrompt } from './prompts/hardware-analyst.prompt.js';

type AiQueryRequest = z.infer<typeof AiQueryBody>;

const ARABIC_REGEX = /[\u0600-\u06FF]/;
const JORDAN_STORE_IDS = [11, 12, 13, 14, 15] as const;

interface AiResponse {
  answer: string;
  recommendedProductIds: number[];
  followUpQuestions: string[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async query(body: AiQueryRequest): Promise<{
    answer: string;
    recommendations: unknown[];
    followUpQuestions: string[];
    sources: string[];
  }> {
    const arabic = ARABIC_REGEX.test(body.question);

    // ── Build product catalog with Jordan store data ──────────────────────
    const allProducts = await this.db.select().from(productsTable);
    const allProductIds = allProducts.map((p) => p.id);

    // Batch-fetch all listings (not per product)
    const allListings =
      allProductIds.length > 0
        ? await this.db
            .select()
            .from(storeListingsTable)
            .where(inArray(storeListingsTable.productId, allProductIds))
        : [];

    // Fetch Jordan store metadata once
    const jordanStores = await this.db
      .select()
      .from(storesTable)
      .where(inArray(storesTable.id, [...JORDAN_STORE_IDS]));
    const jordanStoreNames = new Set(jordanStores.map((s) => s.name));

    const listingsByProduct = new Map<number, (typeof allListings)[0][]>();
    for (const l of allListings) {
      const arr = listingsByProduct.get(l.productId) ?? [];
      arr.push(l);
      listingsByProduct.set(l.productId, arr);
    }

    const catalog = allProducts.map((p) => {
      const listings = listingsByProduct.get(p.id) ?? [];
      const prices = listings.map((l) => Number(l.priceUsd));
      const jordanListings = listings
        .filter((l) => jordanStoreNames.has(l.storeName) || JORDAN_STORE_IDS.includes(l.storeId as (typeof JORDAN_STORE_IDS)[number]))
        .map((l) => ({
          storeName: l.storeName,
          priceUsd: Number(l.priceUsd),
          currency: l.currency,
          productUrl: l.productUrl,
          inStock: l.inStock,
        }))
        // Jordan stores first
        .sort((a) => (jordanStoreNames.has(a.storeName) ? -1 : 1));

      return {
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        categorySlug: p.categorySlug,
        description: p.description,
        specs: p.specs as Record<string, string>,
        rating: p.rating ? Number(p.rating) : null,
        lowestPriceUsd: prices.length ? Math.min(...prices) : null,
        highestPriceUsd: prices.length ? Math.max(...prices) : null,
        storeCount: listings.length,
        jordanListings: jordanListings.length > 0 ? jordanListings : undefined,
      };
    });

    // ── Invoke OpenAI ─────────────────────────────────────────────────────
    const systemPrompt = HardwareAnalystPrompt.build({
      catalog,
      budget: body.budget ?? null,
      region: body.region ?? null,
      context: body.context ?? null,
      arabic,
    });

    let parsed: AiResponse;
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: body.question },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'hardware_analyst_response',
            strict: true,
            schema: {
              type: 'object',
              properties: {
                answer: { type: 'string' },
                recommendedProductIds: {
                  type: 'array',
                  items: { type: 'integer' },
                },
                followUpQuestions: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['answer', 'recommendedProductIds', 'followUpQuestions'],
              additionalProperties: false,
            },
          },
        },
        max_completion_tokens: 1500,
      });

      const raw = completion.choices[0]?.message?.content ?? '{}';
      parsed = JSON.parse(raw) as AiResponse;
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      this.logger.error('OpenAI request failed', err instanceof Error ? err.stack : detail);
      throw new InternalServerErrorException(`AI error: ${detail}`);
    }

    // ── Enrich recommended products ───────────────────────────────────────
    const recommendations: unknown[] = [];
    const sources = new Set<string>();
    if (parsed.recommendedProductIds?.length > 0) {
      const recommended = allProducts.filter((p) =>
        parsed.recommendedProductIds.includes(p.id),
      );
      for (const p of recommended) {
        const listings = listingsByProduct.get(p.id) ?? [];
        const prices = listings.map((l) => Number(l.priceUsd));

        // Collect store names as sources for this recommendation
        for (const l of listings) {
          if (l.storeName) sources.add(l.storeName);
        }

        recommendations.push({
          id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          categorySlug: p.categorySlug,
          imageUrl: p.imageUrl ?? null,
          description: p.description,
          specs: p.specs as Record<string, string>,
          rating: p.rating ? Number(p.rating) : null,
          lowestPriceUsd: prices.length ? Math.min(...prices) : null,
          highestPriceUsd: prices.length ? Math.max(...prices) : null,
          storeCount: listings.length,
        });
      }
    }

    return {
      answer: parsed.answer ?? '',
      recommendations,
      followUpQuestions: parsed.followUpQuestions ?? [],
      sources: [...sources],
    };
  }
}
