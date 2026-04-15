import type { CanonicalListing } from "../types";

interface BridgeMedia {
  MediaURL?: string;
  [key: string]: unknown;
}

export function mapResoProperty(
  raw: Record<string, unknown>,
): CanonicalListing {
  const listingKey = String(raw.ListingKey ?? raw.ListingId ?? "");

  const title = buildTitle(raw);
  const media = Array.isArray(raw.Media) ? (raw.Media as BridgeMedia[]) : [];
  const imageUrls = media
    .map((m) => m.MediaURL)
    .filter((u): u is string => typeof u === "string");

  const coords = raw.Coordinates as
    | { Latitude?: number; Longitude?: number }
    | undefined;

  return {
    id: `bridge_${listingKey}`,
    sourceListingId: listingKey,
    source: "bridge-reso",
    title,
    neighborhood:
      stringOrUndef(raw.SubdivisionName) ??
      stringOrUndef(raw.MLSAreaMajor) ??
      "",
    city: stringOrUndef(raw.City),
    state: stringOrUndef(raw.StateOrProvince),
    postalCode: stringOrUndef(raw.PostalCode),
    price: Number(raw.ListPrice ?? 0),
    bedrooms: Number(raw.BedroomsTotal ?? 0),
    bathrooms: Number(raw.BathroomsTotalDecimal ?? 0),
    sqft: raw.LivingArea ? Number(raw.LivingArea) : undefined,
    imageUrls,
    listedAt: stringOrUndef(raw.ListingContractDate ?? raw.OnMarketDate),
    modifiedAt: stringOrUndef(raw.BridgeModificationTimestamp),
    url: raw.UnparsedAddress
      ? `https://example.com/listing/${listingKey}`
      : undefined,
    latitude: coords?.Latitude,
    longitude: coords?.Longitude,
    score: 0.5,
    compliance: {
      sourceId: "bridge_reso",
      sourceKind: "mls",
      recordFeedTypes: Array.isArray(raw.FeedTypes)
        ? (raw.FeedTypes as string[])
        : undefined,
    },
    diagnostics: {
      rawId: listingKey,
      rawModifiedAt: String(raw.BridgeModificationTimestamp ?? ""),
    },
  };
}

function buildTitle(raw: Record<string, unknown>): string {
  if (typeof raw.UnparsedAddress === "string" && raw.UnparsedAddress) {
    return raw.UnparsedAddress;
  }
  if (typeof raw.PublicRemarks === "string" && raw.PublicRemarks) {
    return raw.PublicRemarks.slice(0, 80);
  }
  return "Untitled Listing";
}

function stringOrUndef(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}
