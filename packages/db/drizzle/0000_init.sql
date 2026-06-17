CREATE TABLE IF NOT EXISTS "listings" (
  "id" text PRIMARY KEY NOT NULL,
  "source" text NOT NULL,
  "title" text NOT NULL,
  "neighborhood" text NOT NULL,
  "address" text,
  "price" integer NOT NULL,
  "bedrooms" real NOT NULL,
  "bathrooms" real NOT NULL,
  "sqft" integer,
  "flooring_type" text,
  "lighting_level" text,
  "laundry_option" text,
  "image_urls" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "listed_at" timestamp with time zone NOT NULL,
  "url" text NOT NULL,
  "score" real DEFAULT 0.5 NOT NULL,
  "latitude" double precision,
  "longitude" double precision,
  "raw_payload" jsonb,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "listings_neighborhood_idx" ON "listings" ("neighborhood");
CREATE INDEX IF NOT EXISTS "listings_price_idx" ON "listings" ("price");
CREATE INDEX IF NOT EXISTS "listings_listed_at_idx" ON "listings" ("listed_at");

CREATE TABLE IF NOT EXISTS "user_memory" (
  "user_id" text PRIMARY KEY NOT NULL,
  "last_query" text,
  "preferred_neighborhoods" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "preferred_flooring" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "max_budget_hint" integer,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "favorites" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "listing_id" text NOT NULL REFERENCES "listings"("id") ON DELETE CASCADE,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "favorites_user_listing_idx" ON "favorites" ("user_id", "listing_id");
CREATE INDEX IF NOT EXISTS "favorites_user_idx" ON "favorites" ("user_id");

CREATE TABLE IF NOT EXISTS "saved_searches" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "name" text NOT NULL,
  "params" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "saved_searches_user_idx" ON "saved_searches" ("user_id");
