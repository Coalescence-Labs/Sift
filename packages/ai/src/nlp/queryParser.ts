import type { ListingQuery } from "@sift/core";
import { SF_NEIGHBORHOODS } from "./neighborhoods";

export type ParsedQuery = {
  filters: Partial<ListingQuery>;
  neighborhoods: string[];
  confidence: number;
  unrecognizedTokens: string[];
};

const moneyValue = String.raw`\$?\s*(\d{1,3}(?:,\d{3})+|\d+)`;
const moneyPattern = new RegExp(moneyValue, "g");
const bedsPattern = /(\d+(?:\.\d+)?)\s*(?:\+?\s*)?(?:bed|beds|bedroom|bedrooms|br)\b/i;
const bathsPattern = /(\d+(?:\.\d+)?)\s*(?:\+?\s*)?(?:bath|baths|bathroom|bathrooms|ba)\b/i;

const underPricePattern = new RegExp(String.raw`(?:under|below|max|less than|up to)\s*${moneyValue}`, "i");
const overPricePattern = new RegExp(String.raw`(?:over|above|min|more than|at least)\s*${moneyValue}`, "i");
const rangePricePattern = new RegExp(String.raw`${moneyValue}\s*(?:-|to)\s*${moneyValue}`, "i");

function parseMoney(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

function extractNeighborhoods(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const hood of SF_NEIGHBORHOODS) {
    const pattern = new RegExp(`\\b${hood.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (pattern.test(lower)) found.push(hood);
  }
  if (/\bsoma\b/i.test(lower) && !found.includes("SoMa")) found.push("SoMa");
  return found;
}

function tokenizeForUnrecognized(text: string, recognized: Set<string>): string[] {
  return text
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9$]/gi, ""))
    .filter((t) => t.length > 2 && !recognized.has(t.toLowerCase()));
}

export function queryToFilters(input: string): Partial<ListingQuery> {
  return parseQuery(input).filters;
}

export function parseQuery(input: string): ParsedQuery {
  const normalized = input.trim();
  const lower = normalized.toLowerCase();
  const filters: Partial<ListingQuery> = {};
  const recognized = new Set<string>();
  let matchCount = 0;

  const neighborhoods = extractNeighborhoods(normalized);
  if (neighborhoods.length) matchCount += neighborhoods.length;

  const underMatch = lower.match(underPricePattern);
  if (underMatch) {
    filters.maxPrice = parseMoney(underMatch[1]);
    matchCount += 1;
  }

  const overMatch = lower.match(overPricePattern);
  if (overMatch) {
    filters.minPrice = parseMoney(overMatch[1]);
    matchCount += 1;
  }

  const rangeMatch = normalized.match(rangePricePattern);
  if (rangeMatch) {
    filters.minPrice = parseMoney(rangeMatch[1]);
    filters.maxPrice = parseMoney(rangeMatch[2]);
    matchCount += 1;
  }

  if (!underMatch && !overMatch && !rangeMatch) {
    const prices = [...lower.matchAll(moneyPattern)].map((m) => parseMoney(m[1]));
    if (prices.length >= 1) {
      filters.minPrice = Math.min(...prices);
      matchCount += 1;
    }
    if (prices.length >= 2) {
      filters.maxPrice = Math.max(...prices);
      matchCount += 1;
    }
  }

  const beds = lower.match(bedsPattern);
  if (beds) {
    filters.minBeds = Number(beds[1]);
    matchCount += 1;
  }

  const baths = lower.match(bathsPattern);
  if (baths) {
    filters.minBaths = Number(baths[1]);
    matchCount += 1;
  }

  if (/\bhardwood\b/i.test(lower)) {
    filters.flooringType = "hardwood";
    matchCount += 1;
  } else if (/\bno\s+carpet\b/i.test(lower) || /\bwithout\s+carpet\b/i.test(lower)) {
    (filters as Partial<ListingQuery & { excludeFlooringType?: string }>).excludeFlooringType = "carpet";
    matchCount += 1;
  } else if (/\bcarpet\b/i.test(lower) && !/\bno\s+carpet\b/i.test(lower)) {
    filters.flooringType = "carpet";
    matchCount += 1;
  }

  if (/\b(in[- ]unit|in unit)\s+laundry\b/i.test(lower) || /\bw\/\s*laundry\b/i.test(lower)) {
    filters.laundryOption = "in_unit";
    matchCount += 1;
  } else if (/\bon[- ]site\s+laundry\b/i.test(lower)) {
    filters.laundryOption = "on_site";
    matchCount += 1;
  } else if (/\bno\s+laundry\b/i.test(lower)) {
    filters.laundryOption = "none";
    matchCount += 1;
  }

  if (/\b(bright|sunlit|sunny|lots of light)\b/i.test(lower)) {
    filters.lightingLevel = "high";
    matchCount += 1;
  } else if (/\b(dim|dark|low light)\b/i.test(lower)) {
    filters.lightingLevel = "low";
    matchCount += 1;
  }

  filters.q = input;

  const tokenCount = normalized.split(/\s+/).filter(Boolean).length || 1;
  const confidence = Math.min(1, matchCount / Math.max(1, tokenCount * 0.5));

  return {
    filters,
    neighborhoods,
    confidence,
    unrecognizedTokens: tokenizeForUnrecognized(normalized, recognized),
  };
}

export function mergeQueryFilters(
  urlFilters: Partial<ListingQuery>,
  nlpFilters: Partial<ListingQuery>,
): Partial<ListingQuery> {
  const merged: Partial<ListingQuery> = { ...nlpFilters };

  for (const [key, value] of Object.entries(urlFilters)) {
    if (value !== undefined && value !== "") {
      (merged as Record<string, unknown>)[key] = value;
    }
  }

  if (urlFilters.q !== undefined && urlFilters.q !== "") merged.q = urlFilters.q;
  else if (nlpFilters.q) merged.q = nlpFilters.q;

  return merged;
}
