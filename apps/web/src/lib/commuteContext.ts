import type { Listing } from "@sift/core";
import type { OriginCoordinates } from "./locationOrigin";

export type CommutePoi = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
};

export const DEFAULT_COMMUTE_POIS: CommutePoi[] = [
  { id: "downtown", label: "Downtown (FiDi)", latitude: 37.7946, longitude: -122.3999 },
  { id: "soma", label: "SoMa / tech corridor", latitude: 37.7786, longitude: -122.4056 },
  { id: "sfo", label: "SFO Airport", latitude: 37.6213, longitude: -122.379 },
  { id: "ucsf", label: "UCSF Parnassus", latitude: 37.7631, longitude: -122.4586 },
];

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

export type CommuteEstimate = {
  poi: CommutePoi;
  distanceMiles: number | null;
  estimatedMinutes: number | null;
};

export function estimateCommuteMinutes(distanceMiles: number): number {
  const urbanMph = 18;
  return Math.max(5, Math.round((distanceMiles / urbanMph) * 60));
}

export function computeCommuteEstimates(
  listing: Listing,
  pois: CommutePoi[] = DEFAULT_COMMUTE_POIS,
): CommuteEstimate[] {
  if (listing.latitude === undefined || listing.longitude === undefined) {
    return pois.map((poi) => ({ poi, distanceMiles: null, estimatedMinutes: null }));
  }

  return pois.map((poi) => {
    const distanceKm = haversineKm(listing.latitude!, listing.longitude!, poi.latitude, poi.longitude);
    const distanceMiles = Number((distanceKm * 0.621371).toFixed(1));
    return {
      poi,
      distanceMiles,
      estimatedMinutes: estimateCommuteMinutes(distanceMiles),
    };
  });
}

export function commuteEstimateForOrigin(
  listing: Listing,
  origin: OriginCoordinates,
  label = "Your destination",
): CommuteEstimate {
  if (listing.latitude === undefined || listing.longitude === undefined) {
    return {
      poi: { id: "custom", label, latitude: origin.latitude, longitude: origin.longitude },
      distanceMiles: null,
      estimatedMinutes: null,
    };
  }

  const distanceKm = haversineKm(
    listing.latitude,
    listing.longitude,
    origin.latitude,
    origin.longitude,
  );
  const distanceMiles = Number((distanceKm * 0.621371).toFixed(1));
  return {
    poi: { id: "custom", label, latitude: origin.latitude, longitude: origin.longitude },
    distanceMiles,
    estimatedMinutes: estimateCommuteMinutes(distanceMiles),
  };
}
