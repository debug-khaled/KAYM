import { pgTable, text, serial, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dealsTable = pgTable("deals", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  storeName: text("store_name").notNull(),
  storeCountry: text("store_country").notNull(),
  originalPriceUsd: numeric("original_price_usd", { precision: 10, scale: 2 }).notNull(),
  salePriceUsd: numeric("sale_price_usd", { precision: 10, scale: 2 }).notNull(),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).notNull(),
  productUrl: text("product_url").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const insertDealSchema = createInsertSchema(dealsTable).omit({ id: true });
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type Deal = typeof dealsTable.$inferSelect;
