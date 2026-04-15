import type { Listing } from "@sift/core";

export type OriginCoordinates = {
  latitude: number;
  longitude: number;
};

function averageCoordinates(points: OriginCoordinates[]): OriginCoordinates | undefined {
  if (points.length === 0) return undefined;
  const sums = points.reduce(
    (acc, point) => ({
      latitude: acc.latitude + point.latitude,
      longitude: acc.longitude + point.longitude,
    }),
    { latitude: 0, longitude: 0 },
  );
  return {
    latitude: Number((sums.latitude / points.length).toFixed(6)),
    longitude: Number((sums.longitude / points.length).toFixed(6)),
  };
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ");
}

function neighborhoodCentroid(query: string, listings: Listing[]): OriginCoordinates | undefined {
  const queryKey = normalizeKey(query);
  if (!queryKey) return undefined;

  const points = listings
    .filter(
      (listing) =>
        listing.latitude !== undefined &&
        listing.longitude !== undefined &&
        (normalizeKey(listing.neighborhood) === queryKey || queryKey.includes(normalizeKey(listing.neighborhood))),
    )
    .map((listing) => ({ latitude: listing.latitude as number, longitude: listing.longitude as number }));

  return averageCoordinates(points);
}

function zipCodeCentroid(query: string, listings: Listing[]): OriginCoordinates | undefined {
  const zipMatch = query.match(/\b\d{5}(?:-\d{4})?\b/);
  if (!zipMatch) return undefined;

  const zip5 = zipMatch[0].slice(0, 5);
  const points = listings
    .filter(
      (listing) =>
        listing.latitude !== undefined &&
        listing.longitude !== undefined &&
        typeof listing.address === "string" &&
        new RegExp(`\\b${zip5}(?:-\\d{4})?\\b`).test(listing.address),
    )
    .map((listing) => ({ latitude: listing.latitude as number, longitude: listing.longitude as number }));

  return averageCoordinates(points);
}

function parseCrossStreetTerms(query: string): string[] {
  const lowered = query.toLowerCase();
  const separators = [" & ", " and ", " / ", " at "];
  for (const separator of separators) {
    if (!lowered.includes(separator)) continue;
    return lowered
      .split(separator)
      .map((term) => term.trim())
      .filter((term) => term.length > 1);
  }
  return [];
}

function crossStreetCentroid(query: string, listings: Listing[]): OriginCoordinates | undefined {
  const terms = parseCrossStreetTerms(query);
  if (terms.length < 2) return undefined;

  const points = listings
    .filter((listing) => {
      if (listing.latitude === undefined || listing.longitude === undefined || !listing.address) return false;
      const address = listing.address.toLowerCase();
      return terms.every((term) => address.includes(term));
    })
    .map((listing) => ({ latitude: listing.latitude as number, longitude: listing.longitude as number }));

  return averageCoordinates(points);
}

export function guessOriginFromListings(query: string, listings: Listing[]): OriginCoordinates | undefined {
  return (
    zipCodeCentroid(query, listings) ??
    neighborhoodCentroid(query, listings) ??
    crossStreetCentroid(query, listings)
  );
}

export async function geocodeWithGoogleMaps(query: string): Promise<OriginCoordinates | undefined> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return undefined;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 140);

  try {
    const params = new URLSearchParams({
      key: apiKey,
      address: query,
      region: "us",
    });
    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) return undefined;

    const data = (await response.json()) as {
      status?: string;
      results?: Array<{ geometry?: { location?: { lat?: number; lng?: number } } }>;
    };

    const first = data.results?.[0]?.geometry?.location;
    if (data.status !== "OK" || !first) return undefined;
    if (!Number.isFinite(first.lat) || !Number.isFinite(first.lng)) return undefined;
    return { latitude: first.lat as number, longitude: first.lng as number };
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
