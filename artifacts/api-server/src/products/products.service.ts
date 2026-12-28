import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { productsTable, storeListingsTable } from '@workspace/db';
import { eq, ilike, and, sql, or, inArray } from 'drizzle-orm';
import type { z } from 'zod';
import type {
  SearchProductsQueryParams,
  GetTrendingProductsQueryParams,
} from '@workspace/api-zod';
import { DRIZZLE_DB } from '../database/database.constants.js';
import type { DrizzleDb } from '../database/drizzle.types.js';

type Product = typeof productsTable.$inferSelect;
type StoreListing = typeof storeListingsTable.$inferSelect;
type SearchParams = z.infer<typeof SearchProductsQueryParams>;
type TrendingParams = z.infer<typeof GetTrendingProductsQueryParams>;

export interface EnrichedProduct {
  id: number;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  description: string;
  imageUrl: string | null;
  specs: Record<string, string>;
  rating: number | null;
  lowestPriceUsd: number | null;
  highestPriceUsd: number | null;
  storeCount: number;
}

export interface EnrichedListing {
  id: number;
  productId: number;
  storeId: number;
  storeName: string;
  storeRegion: string;
  price: number;
  priceUsd: number;
  currency: string;
  productUrl: string;
  inStock: boolean;
  lastUpdated: string;
}

@Injectable()
export class ProductsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDb) {}

  /** Build enriched products from a flat listings batch — no per-product queries */
  private enrichProducts(
    products: Product[],
    allListings: StoreListing[],
  ): EnrichedProduct[] {
    const listingsByProduct = new Map<number, StoreListing[]>();
    for (const l of allListings) {
      const arr = listingsByProduct.get(l.productId) ?? [];
      arr.push(l);
      listingsByProduct.set(l.productId, arr);
    }
    return products.map((p) => {
      const listings = listingsByProduct.get(p.id) ?? [];
      const prices = listings.map((l) => Number(l.priceUsd));
      return {
        ...p,
        specs: p.specs as Record<string, string>,
        rating: p.rating ? Number(p.rating) : null,
        lowestPriceUsd: prices.length ? Math.min(...prices) : null,
        highestPriceUsd: prices.length ? Math.max(...prices) : null,
        storeCount: listings.length,
      };
    });
  }

  /** Map listings to serialisable shape */
  private serializeListings(listings: StoreListing[]): EnrichedListing[] {
    return listings.map((l) => ({
      ...l,
      price: Number(l.price),
      priceUsd: Number(l.priceUsd),
      lastUpdated: l.lastUpdated.toISOString(),
    }));
  }

  async search(params: SearchParams): Promise<{ products: EnrichedProduct[]; total: number; page: number }> {
    const conditions = [];
    if (params.category) conditions.push(eq(productsTable.categorySlug, params.category));
    if (params.brand) conditions.push(ilike(productsTable.brand, `%${params.brand}%`));
    if (params.q) {
      conditions.push(
        or(
          ilike(productsTable.name, `%${params.q}%`),
          ilike(productsTable.brand, `%${params.q}%`),
          ilike(productsTable.description, `%${params.q}%`),
        )!,
      );
    }

    const products = await this.db
      .select()
      .from(productsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .limit(50);

    if (products.length === 0) return { products: [], total: 0, page: 1 };

    // Single batch fetch — fixes N+1 from original Express route
    const productIds = products.map((p) => p.id);
    const allListings = await this.db
      .select()
      .from(storeListingsTable)
      .where(inArray(storeListingsTable.productId, productIds));

    // Per-product listing index for filtering
    const listingsByProduct = new Map<number, StoreListing[]>();
    for (const l of allListings) {
      const arr = listingsByProduct.get(l.productId) ?? [];
      arr.push(l);
      listingsByProduct.set(l.productId, arr);
    }

    const enriched = this.enrichProducts(products, allListings).filter((p) => {
      const productListings = listingsByProduct.get(p.id) ?? [];

      if (params.minPrice !== undefined && (p.lowestPriceUsd === null || p.lowestPriceUsd < params.minPrice)) {
        return false;
      }
      if (params.maxPrice !== undefined && (p.lowestPriceUsd === null || p.lowestPriceUsd > params.maxPrice)) {
        return false;
      }
      if (params.region) {
        if (!productListings.some((l) => l.storeRegion === params.region)) return false;
      }
      if (params.inStock != null) {
        const inStockFilter =
          params.inStock === true || (params.inStock as unknown as string) === 'true';
        if (!productListings.some((l) => l.inStock === inStockFilter)) return false;
      }
      return true;
    });

    return { products: enriched, total: enriched.length, page: 1 };
  }

  async trending(params: TrendingParams): Promise<EnrichedProduct[]> {
    const limit = params.limit ?? 8;
    const conditions = params.category ? [eq(productsTable.categorySlug, params.category)] : [];

    const products = await this.db
      .select()
      .from(productsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(sql`RANDOM()`)
      .limit(limit);

    if (products.length === 0) return [];

    const productIds = products.map((p) => p.id);
    const allListings = await this.db
      .select()
      .from(storeListingsTable)
      .where(inArray(storeListingsTable.productId, productIds));

    return this.enrichProducts(products, allListings);
  }

  async findById(id: number): Promise<{
    product: EnrichedProduct;
    listings: EnrichedListing[];
    priceHistoryUsd: { date: string; priceUsd: number }[];
    similarProducts: EnrichedProduct[];
  }> {
    const [product] = await this.db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, id));

    if (!product) throw new NotFoundException('Product not found');

    // Parallel: fetch this product's listings + similar products
    const [listings, similarRaw] = await Promise.all([
      this.db.select().from(storeListingsTable).where(eq(storeListingsTable.productId, id)),
      this.db
        .select()
        .from(productsTable)
        .where(and(eq(productsTable.categorySlug, product.categorySlug), sql`${productsTable.id} != ${id}`))
        .limit(4),
    ]);

    const prices = listings.map((l) => Number(l.priceUsd));

    // Synthetic 6-month price history
    const now = new Date();
    const priceHistoryUsd = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - (5 - i));
      const basePrice = prices.length ? Math.min(...prices) : 300;
      const variation = basePrice * 0.1 * (Math.random() - 0.5);
      return {
        date: d.toISOString().split('T')[0]!,
        priceUsd: Math.round((basePrice + variation) * 100) / 100,
      };
    });

    // Batch-fetch similar product listings — fixes second N+1
    const similarIds = similarRaw.map((p) => p.id);
    const similarListings =
      similarIds.length > 0
        ? await this.db
            .select()
            .from(storeListingsTable)
            .where(inArray(storeListingsTable.productId, similarIds))
        : [];

    const enrichedProduct: EnrichedProduct = {
      ...product,
      specs: product.specs as Record<string, string>,
      rating: product.rating ? Number(product.rating) : null,
      lowestPriceUsd: prices.length ? Math.min(...prices) : null,
      highestPriceUsd: prices.length ? Math.max(...prices) : null,
      storeCount: listings.length,
    };

    return {
      product: enrichedProduct,
      listings: this.serializeListings(listings),
      priceHistoryUsd,
      similarProducts: this.enrichProducts(similarRaw, similarListings),
    };
  }

  async getSummary(): Promise<{
    totalProducts: number;
    totalStores: number;
    totalRegions: number;
    averagePriceByCategory: { category: string; avgPriceUsd: number; productCount: number }[];
    topDealsCount: number;
    lastUpdated: string;
  }> {
    const [allProducts, allListings] = await Promise.all([
      this.db.select().from(productsTable),
      this.db.select().from(storeListingsTable),
    ]);

    const categoryMap = new Map<string, { total: number; count: number }>();
    for (const p of allProducts) {
      const pListings = allListings.filter((l) => l.productId === p.id);
      if (pListings.length === 0) continue;
      const avg = pListings.reduce((sum, l) => sum + Number(l.priceUsd), 0) / pListings.length;
      const existing = categoryMap.get(p.category) ?? { total: 0, count: 0 };
      categoryMap.set(p.category, { total: existing.total + avg, count: existing.count + 1 });
    }

    const averagePriceByCategory = Array.from(categoryMap.entries()).map(
      ([category, { total, count }]) => ({
        category,
        avgPriceUsd: Math.round((total / count) * 100) / 100,
        productCount: count,
      }),
    );

    return {
      totalProducts: allProducts.length,
      totalStores: new Set(allListings.map((l) => l.storeId)).size,
      totalRegions: new Set(allListings.map((l) => l.storeRegion)).size,
      averagePriceByCategory,
      topDealsCount: 12,
      lastUpdated: new Date().toISOString(),
    };
  }
}
