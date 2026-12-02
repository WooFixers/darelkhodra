import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name_ar: text("name_ar").notNull(),
  name_fr: text("name_fr").notNull(),
  image: text("image"),
  position: integer("position").notNull().default(0),
  is_active: integer("is_active", { mode: "boolean" }).notNull().default(true),
  created_at: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updated_at: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category_id: integer("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  name_ar: text("name_ar").notNull(),
  name_fr: text("name_fr").notNull(),
  unit: text("unit", { enum: ["kg", "piece"] }).notNull(),
  step: real("step").notNull().default(0.5),
  min_qty: real("min_qty").notNull().default(0.5),
  image: text("image"),
  position: integer("position").notNull().default(0),
  is_active: integer("is_active", { mode: "boolean" }).notNull().default(true),
  created_at: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updated_at: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const b2bRequests = sqliteTable("b2b_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  business_name: text("business_name").notNull(),
  contact_name: text("contact_name"),
  phone: text("phone").notNull(),
  business_type: text("business_type").notNull(),
  message: text("message").notNull(),
  locale: text("locale").notNull().default("ar"),
  handled: integer("handled", { mode: "boolean" }).notNull().default(false),
  created_at: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const ORDER_STATUSES = [
  "waiting",
  "confirmed",
  "delivered",
  "canceled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customer_name: text("customer_name").notNull(),
  address: text("address").notNull(),
  note: text("note"),
  items_json: text("items_json").notNull(),
  locale: text("locale").notNull().default("ar"),
  status: text("status", { enum: ORDER_STATUSES })
    .notNull()
    .default("waiting"),
  created_at: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updated_at: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type B2bRequest = typeof b2bRequests.$inferSelect;
export type NewB2bRequest = typeof b2bRequests.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
