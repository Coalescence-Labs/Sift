import type { Listing, ListingQuery, ListingSortMode } from "../listing-schema";

function tieBreakById(a: Listing, b: Listing): number {
  return a.id.localeCompare(b.id);
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const earthRadiusKm = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(h)));
}

export type SortOrigin = { latitude: number; longitude: number };

export function sortListingsByMode(
  listings: Listing[],
  mode: ListingSortMode,
  origin?: SortOrigin,
): Listing[] {
  const copy = [...listings];

  switch (mode) {
    case "recommended":
      return copy.sort((a, b) => b.score - a.score || tieBreakById(a, b));
    case "listed_newest":
      return copy.sort((a, b) => Date.parse(b.listedAt) - Date.parse(a.listedAt) || tieBreakById(a, b));
    case "listed_oldest":
      return copy.sort((a, b) => Date.parse(a.listedAt) - Date.parse(b.listedAt) || tieBreakById(a, b));
    case "price_asc":
      return copy.sort((a, b) => a.price - b.price || tieBreakById(a, b));
    case "price_desc":
      return copy.sort((a, b) => b.price - a.price || tieBreakById(a, b));
    case "sqft_asc":
      return copy.sort((a, b) => {
        const av = a.sqft ?? Number.POSITIVE_INFINITY;
        const bv = b.sqft ?? Number.POSITIVE_INFINITY;
        return av - bv || tieBreakById(a, b);
      });
    case "sqft_desc":
      return copy.sort((a, b) => {
        const av = a.sqft ?? Number.NEGATIVE_INFINITY;
        const bv = b.sqft ?? Number.NEGATIVE_INFINITY;
        return bv - av || tieBreakById(a, b);
      });
    case "bedrooms_asc":
      return copy.sort((a, b) => a.bedrooms - b.bedrooms || tieBreakById(a, b));
    case "bedrooms_desc":
      return copy.sort((a, b) => b.bedrooms - a.bedrooms || tieBreakById(a, b));
    case "distance": {
      if (!origin) return copy;
      return copy.sort((a, b) => {
        const da =
          a.latitude !== undefined && a.longitude !== undefined
            ? haversineKm(origin.latitude, origin.longitude, a.latitude, a.longitude)
            : Number.POSITIVE_INFINITY;
        const db =
          b.latitude !== undefined && b.longitude !== undefined
            ? haversineKm(origin.latitude, origin.longitude, b.latitude, b.longitude)
            : Number.POSITIVE_INFINITY;
        return da - db || tieBreakById(a, b);
      });
    }
  }
}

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
  return sortListingsByMode(listings, "recommended");
}
