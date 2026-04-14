import type { ListingQuery } from "@sift/core";

const moneyPattern = /\$?(\d{3,6})/g;
const bedsPattern = /(\d+)\s*(?:bed|beds|bedroom|bedrooms)/i;
const bathsPattern = /(\d+(?:\.\d+)?)\s*(?:bath|baths|bathroom|bathrooms)/i;

export function queryToFilters(input: string): Partial<ListingQuery> {
  const normalized = input.toLowerCase();
  const filters: Partial<ListingQuery> = {};

  const prices = [...normalized.matchAll(moneyPattern)].map((match) => Number(match[1]));
  if (prices.length >= 1) filters.minPrice = Math.min(...prices);
  if (prices.length >= 2) filters.maxPrice = Math.max(...prices);

  const beds = normalized.match(bedsPattern);
  if (beds) filters.minBeds = Number(beds[1]);

  const baths = normalized.match(bathsPattern);
  if (baths) filters.minBaths = Number(baths[1]);

  if (normalized.includes("hardwood")) filters.flooringType = "hardwood";
  if (normalized.includes("bright") || normalized.includes("sun")) filters.lightingLevel = "high";
  if (normalized.includes("dim")) filters.lightingLevel = "low";

  filters.q = input;
  return filters;
}
