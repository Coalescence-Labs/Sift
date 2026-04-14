import { z } from "zod";

export const listingSchema = z.object({
  id: z.string(),
  source: z.string(),
  title: z.string(),
  neighborhood: z.string(),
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
});

export type ListingQuery = z.infer<typeof listingQuerySchema>;
