import { pgTable, text, serial, numeric, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storeListingsTable = pgTable("store_listings", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  storeId: integer("store_id").notNull(),
  storeName: text("store_name").notNull(),
  storeCountry: text("store_country").notNull(),
  storeRegion: text("store_region").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull(),
  priceUsd: numeric("price_usd", { precision: 10, scale: 2 }).notNull(),
  inStock: boolean("in_stock").notNull().default(true),
  productUrl: text("product_url").notNull(),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStoreListingSchema = createInsertSchema(storeListingsTable).omit({ id: true, lastUpdated: true });
export type InsertStoreListing = z.infer<typeof insertStoreListingSchema>;
export type StoreListing = typeof storeListingsTable.$inferSelect;
