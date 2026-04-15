import type { Listing } from "@sift/core";
import type { CanonicalListing } from "../adapters/types";

export function toApiListing(canonical: CanonicalListing): Listing {
  return {
    id: canonical.id,
    source: canonical.source,
    title: canonical.title,
    neighborhood: canonical.neighborhood ?? "",
    price: canonical.price ?? 0,
    bedrooms: canonical.bedrooms ?? 0,
    bathrooms: canonical.bathrooms ?? 0,
    sqft: canonical.sqft,
    flooringType: canonical.flooringType,
    lightingLevel: canonical.lightingLevel,
    laundryOption: canonical.laundryOption,
    imageUrls: canonical.imageUrls,
    listedAt: canonical.listedAt ?? new Date().toISOString(),
    url: canonical.url ?? "",
    score: canonical.score ?? 0.5,
    latitude: canonical.latitude,
    longitude: canonical.longitude,
  };
}

export function toApiListings(canonicals: CanonicalListing[]): Listing[] {
  return canonicals.map(toApiListing);
}
