import type { Listing, ListingQuery } from "../listing-schema";

export function filterListings(listings: Listing[], query: ListingQuery): Listing[] {
  return listings.filter((listing) => {
    if (query.minPrice !== undefined && listing.price < query.minPrice) return false;
    if (query.maxPrice !== undefined && listing.price > query.maxPrice) return false;
    if (query.minBeds !== undefined && listing.bedrooms < query.minBeds) return false;
    if (query.maxBeds !== undefined && listing.bedrooms > query.maxBeds) return false;
    if (query.minBaths !== undefined && listing.bathrooms < query.minBaths) return false;
    if (query.maxBaths !== undefined && listing.bathrooms > query.maxBaths) return false;
    if (query.minSqft !== undefined && (listing.sqft ?? 0) < query.minSqft) return false;
    if (query.maxSqft !== undefined && (listing.sqft ?? Number.MAX_SAFE_INTEGER) > query.maxSqft) return false;
    if (query.laundryOption && listing.laundryOption !== query.laundryOption) return false;
    if (query.flooringType && listing.flooringType !== query.flooringType) return false;
    if (query.lightingLevel && listing.lightingLevel !== query.lightingLevel) return false;

    if (query.q) {
      const haystack = `${listing.title} ${listing.neighborhood}`.toLowerCase();
      return haystack.includes(query.q.toLowerCase());
    }

    return true;
  });
}

export function rankListings(listings: Listing[]): Listing[] {
  return [...listings].sort((a, b) => b.score - a.score);
}
