import { pgTable, text, serial, numeric, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const buildsTable = pgTable("builds", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  useCase: text("use_case").notNull(),
  budgetLabel: text("budget_label").notNull(),
  totalPriceUsd: numeric("total_price_usd", { precision: 10, scale: 2 }).notNull(),
  description: text("description").notNull(),
  componentIds: jsonb("component_ids").notNull().default([]),
});

export const buildComponentsTable = pgTable("build_components", {
  id: serial("id").primaryKey(),
  buildId: integer("build_id").notNull(),
  role: text("role").notNull(),
  productId: integer("product_id").notNull(),
  priceUsd: numeric("price_usd", { precision: 10, scale: 2 }).notNull(),
});

export const insertBuildSchema = createInsertSchema(buildsTable).omit({ id: true });
export const insertBuildComponentSchema = createInsertSchema(buildComponentsTable).omit({ id: true });
export type InsertBuild = z.infer<typeof insertBuildSchema>;
export type Build = typeof buildsTable.$inferSelect;
export type BuildComponent = typeof buildComponentsTable.$inferSelect;
