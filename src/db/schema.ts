import {
  pgTable,
  integer,
  serial,
  text,
  timestamp,
  jsonb,
  boolean,
} from "drizzle-orm/pg-core";
import type { Store } from "../app/catalog";

export const settings = pgTable("store_settings", {
  id: integer("id").primaryKey(),
  content: jsonb("content").$type<Store>().notNull(),
});

// Customer messages from the contact form.
export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"), // new | read | replied
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Captured order intents (WhatsApp / email order-link clicks).
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(), // whatsapp | email
  items: text("items").notNull(),
  total: text("total").notNull(),
  status: text("status").notNull().default("new"), // new | contacted | won | lost
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Staff directory managed from the dashboard.
export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Timeline of admin-relevant events (publishes, sign-ins, enquiries…).
export const activity = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // publish | signin | enquiry | lead | password | staff
  detail: text("detail").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Optional password hash; once set it replaces the ADMIN_PASSWORD env value.
export const adminAuth = pgTable("admin_auth", {
  id: integer("id").primaryKey(),
  pwHash: text("pw_hash").notNull(),
});

export type Enquiry = typeof enquiries.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type StaffMember = typeof staff.$inferSelect;
export type Activity = typeof activity.$inferSelect;
