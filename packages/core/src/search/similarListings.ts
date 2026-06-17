import type { Listing } from "../listing-schema";

const PRICE_BAND_RATIO = 0.15;

export type SimilarListingScore = {
  listing: Listing;
  score: number;
};

function priceBandMatch(price: number, candidatePrice: number): boolean {
  const band = price * PRICE_BAND_RATIO;
  return candidatePrice >= price - band && candidatePrice <= price + band;
}

export function scoreSimilarListing(base: Listing, candidate: Listing): number {
  if (candidate.id === base.id) return 0;

  let score = 0;
  if (candidate.neighborhood === base.neighborhood) score += 3;
  if (priceBandMatch(base.price, candidate.price)) score += 2;
  if (candidate.bedrooms === base.bedrooms) score += 1;
  if (candidate.bathrooms === base.bathrooms) score += 0.5;
  return score;
}

export function findSimilarListings(base: Listing, all: Listing[], limit = 6): Listing[] {
  return all
    .filter((candidate) => candidate.id !== base.id)
    .map((candidate) => ({ listing: candidate, score: scoreSimilarListing(base, candidate) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.listing.id.localeCompare(b.listing.id))
    .slice(0, limit)
    .map((entry) => entry.listing);
}
