import { Injectable, Inject } from '@nestjs/common';
import {
  buildsTable,
  buildComponentsTable,
  productsTable,
  storeListingsTable,
} from '@workspace/db';
import { inArray, eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { ListBuildsQueryParams } from '@workspace/api-zod';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';

type ListBuildsQuery = z.infer<typeof ListBuildsQueryParams>;

@Injectable()
export class BuildsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  async findAll(params: ListBuildsQuery): Promise<unknown[]> {
    const allBuilds = await this.db.select().from(buildsTable);

    const filtered = allBuilds.filter((b) => {
      if (params.useCase && b.useCase !== params.useCase) return false;
      if (params.budget && b.budgetLabel !== params.budget) return false;
      return true;
    });

    if (filtered.length === 0) return [];

    // Batch-fetch all components for the filtered builds — fixes N+1
    const buildIds = filtered.map((b) => b.id);
    const allComponents = await this.db
      .select()
      .from(buildComponentsTable)
      .where(inArray(buildComponentsTable.buildId, buildIds));

    if (allComponents.length === 0) {
      return filtered.map((build) => ({
        id: build.id,
        name: build.name,
        useCase: build.useCase,
        budgetLabel: build.budgetLabel,
        totalPriceUsd: Number(build.totalPriceUsd),
        description: build.description,
        components: [],
      }));
    }

    // Batch-fetch all products and listings referenced by components
    const componentProductIds = [...new Set(allComponents.map((c) => c.productId))];

    const [products, allListings] = await Promise.all([
      this.db
        .select()
        .from(productsTable)
        .where(inArray(productsTable.id, componentProductIds)),
      this.db
        .select()
        .from(storeListingsTable)
        .where(inArray(storeListingsTable.productId, componentProductIds)),
    ]);

    const productById = new Map(products.map((p) => [p.id, p]));
    const listingsByProduct = new Map<number, (typeof allListings)[0][]>();
    for (const l of allListings) {
      const arr = listingsByProduct.get(l.productId) ?? [];
      arr.push(l);
      listingsByProduct.set(l.productId, arr);
    }

    const componentsByBuild = new Map<number, (typeof allComponents)[0][]>();
    for (const c of allComponents) {
      const arr = componentsByBuild.get(c.buildId) ?? [];
      arr.push(c);
      componentsByBuild.set(c.buildId, arr);
    }

    return filtered.map((build) => {
      const components = componentsByBuild.get(build.id) ?? [];
      const enrichedComponents = components.map((c) => {
        const product = productById.get(c.productId);
        const listings = listingsByProduct.get(c.productId) ?? [];
        const prices = listings.map((l) => Number(l.priceUsd));

        return {
          role: c.role,
          priceUsd: Number(c.priceUsd),
          product: product
            ? {
                ...product,
                specs: product.specs as Record<string, string>,
                rating: product.rating ? Number(product.rating) : null,
                lowestPriceUsd: prices.length ? Math.min(...prices) : null,
                highestPriceUsd: prices.length ? Math.max(...prices) : null,
                storeCount: listings.length,
              }
            : null,
        };
      });

      return {
        id: build.id,
        name: build.name,
        useCase: build.useCase,
        budgetLabel: build.budgetLabel,
        totalPriceUsd: Number(build.totalPriceUsd),
        description: build.description,
        components: enrichedComponents,
      };
    });
  }
}
