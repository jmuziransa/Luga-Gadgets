import { pgTable, integer, jsonb } from "drizzle-orm/pg-core";
import type { Store } from "../app/catalog";
export const settings = pgTable("store_settings", {
  id: integer("id").primaryKey(),
  content: jsonb("content").$type<Store>().notNull(),
});
