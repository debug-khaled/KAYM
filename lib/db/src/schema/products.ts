import { pgTable, text, serial, numeric, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  categorySlug: text("category_slug").notNull(),
  imageUrl: text("image_url"),
  description: text("description").notNull().default(""),
  specs: jsonb("specs").notNull().default({}),
  rating: numeric("rating", { precision: 3, scale: 1 }),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
