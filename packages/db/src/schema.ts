import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const listings = pgTable(
  "listings",
  {
    id: text("id").primaryKey(),
    source: text("source").notNull(),
    title: text("title").notNull(),
    neighborhood: text("neighborhood").notNull(),
    address: text("address"),
    price: integer("price").notNull(),
    bedrooms: real("bedrooms").notNull(),
    bathrooms: real("bathrooms").notNull(),
    sqft: integer("sqft"),
    flooringType: text("flooring_type"),
    lightingLevel: text("lighting_level"),
    laundryOption: text("laundry_option"),
    imageUrls: jsonb("image_urls").$type<string[]>().notNull().default([]),
    listedAt: timestamp("listed_at", { withTimezone: true, mode: "string" }).notNull(),
    url: text("url").notNull(),
    score: real("score").notNull().default(0.5),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    rawPayload: jsonb("raw_payload"),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("listings_neighborhood_idx").on(table.neighborhood),
    index("listings_price_idx").on(table.price),
    index("listings_listed_at_idx").on(table.listedAt),
  ],
);

export const userMemory = pgTable("user_memory", {
  userId: text("user_id").primaryKey(),
  lastQuery: text("last_query"),
  preferredNeighborhoods: jsonb("preferred_neighborhoods").$type<string[]>().notNull().default([]),
  preferredFlooring: jsonb("preferred_flooring").$type<string[]>().notNull().default([]),
  maxBudgetHint: integer("max_budget_hint"),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
});

export const favorites = pgTable(
  "favorites",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("favorites_user_listing_idx").on(table.userId, table.listingId),
    index("favorites_user_idx").on(table.userId),
  ],
);

export const savedSearches = pgTable(
  "saved_searches",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    params: jsonb("params").$type<Record<string, string>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (table) => [index("saved_searches_user_idx").on(table.userId)],
);
