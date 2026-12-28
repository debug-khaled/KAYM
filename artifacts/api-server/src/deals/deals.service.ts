import { Injectable, Inject } from '@nestjs/common';
import { dealsTable, productsTable, storeListingsTable } from '@workspace/db';
import { inArray, eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { GetDealsQueryParams } from '@workspace/api-zod';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';

type GetDealsQuery = z.infer<typeof GetDealsQueryParams>;

interface EnrichedDeal {
  id: number;
  storeName: string;
  storeCountry: string;
  originalPriceUsd: number;
  salePriceUsd: number;
  discountPercent: number;
  productUrl: string;
  expiresAt: string | null;
  product: {
    id: number;
    name: string;
    brand: string;
    categorySlug: string;
    description: string;
    imageUrl: string | null;
    specs: Record<string, string>;
    rating: number | null;
    lowestPriceUsd: number | null;
    highestPriceUsd: number | null;
    storeCount: number;
    [key: string]: unknown;
  };
}

@Injectable()
export class DealsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(params: GetDealsQuery): Promise<EnrichedDeal[]> {
    const limit = params.limit ?? 20;
    const deals = await this.db.select().from(dealsTable);

    if (deals.length === 0) return [];

    // Batch-fetch products and listings to avoid N+1
    const productIds = [...new Set(deals.map((d) => d.productId))];

    const [products, allListings] = await Promise.all([
      this.db.select().from(productsTable).where(inArray(productsTable.id, productIds)),
      this.db
        .select()
        .from(storeListingsTable)
        .where(inArray(storeListingsTable.productId, productIds)),
    ]);

    const productById = new Map(products.map((p) => [p.id, p]));
    const listingsByProduct = new Map<number, (typeof allListings)[0][]>();
    for (const l of allListings) {
      const arr = listingsByProduct.get(l.productId) ?? [];
      arr.push(l);
      listingsByProduct.set(l.productId, arr);
    }

    const enriched: EnrichedDeal[] = [];
    for (const deal of deals) {
      const product = productById.get(deal.productId);
      if (!product) continue;

      const listings = listingsByProduct.get(deal.productId) ?? [];
      const prices = listings.map((l) => Number(l.priceUsd));

      enriched.push({
        id: deal.id,
        storeName: deal.storeName,
        storeCountry: deal.storeCountry,
        originalPriceUsd: Number(deal.originalPriceUsd),
        salePriceUsd: Number(deal.salePriceUsd),
        discountPercent: Number(deal.discountPercent),
        productUrl: deal.productUrl,
        expiresAt: deal.expiresAt ? deal.expiresAt.toISOString() : null,
        product: {
          ...product,
          specs: product.specs as Record<string, string>,
          rating: product.rating ? Number(product.rating) : null,
          lowestPriceUsd: prices.length ? Math.min(...prices) : null,
          highestPriceUsd: prices.length ? Math.max(...prices) : null,
          storeCount: listings.length,
        },
      });
    }

    let result = enriched;
    if (params.category) {
      result = result.filter((d) => d.product.categorySlug === params.category);
    }
    if (params.region) {
      result = result.filter((d) => d.storeCountry === params.region);
    }

    result.sort((a, b) => b.discountPercent - a.discountPercent);
    return result.slice(0, limit);
  }
}
