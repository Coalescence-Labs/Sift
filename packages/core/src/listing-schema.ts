import { z } from "zod";
import { locationQuerySchema } from "./location-query";

export const listingSortModeSchema = z.enum([
  "recommended",
  "listed_newest",
  "listed_oldest",
  "price_asc",
  "price_desc",
  "sqft_asc",
  "sqft_desc",
  "bedrooms_asc",
  "bedrooms_desc",
  "distance",
]);

export type ListingSortMode = z.infer<typeof listingSortModeSchema>;

export const listingSchema = z.object({
  id: z.string(),
  source: z.string(),
  title: z.string(),
  neighborhood: z.string(),
  address: z.string().optional(),
  price: z.number().int().positive(),
  bedrooms: z.number().nonnegative(),
  bathrooms: z.number().nonnegative(),
  sqft: z.number().int().positive().optional(),
  flooringType: z.string().optional(),
  lightingLevel: z.enum(["low", "medium", "high"]).optional(),
  laundryOption: z.enum(["in_unit", "on_site", "none"]).optional(),
  imageUrls: z.array(z.string().min(1)).default([]),
  listedAt: z.string(),
  url: z.string().url(),
  score: z.number().min(0).max(1).default(0.5),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type Listing = z.infer<typeof listingSchema>;

export const listingQuerySchema = z.object({
  q: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  minBeds: z.coerce.number().optional(),
  maxBeds: z.coerce.number().optional(),
  minBaths: z.coerce.number().optional(),
  maxBaths: z.coerce.number().optional(),
  minSqft: z.coerce.number().optional(),
  maxSqft: z.coerce.number().optional(),
  laundryOption: z.enum(["in_unit", "on_site", "none"]).optional(),
  flooringType: z.string().optional(),
  lightingLevel: z.enum(["low", "medium", "high"]).optional(),
  sort: listingSortModeSchema.default("recommended"),
  originLat: z.coerce.number().min(-90).max(90).optional(),
  originLng: z.coerce.number().min(-180).max(180).optional(),
  originQuery: locationQuerySchema.optional(),
});

export type ListingQuery = z.infer<typeof listingQuerySchema>;
