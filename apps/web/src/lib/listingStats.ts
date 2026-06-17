import type { Listing } from "@sift/core";

export function daysOnMarket(listedAt: string, now = new Date()): number {
  const listed = new Date(listedAt);
  if (Number.isNaN(listed.getTime())) return 0;
  const diffMs = now.getTime() - listed.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function pricePerSqft(price: number, sqft?: number): number | null {
  if (!sqft || sqft <= 0) return null;
  return Math.round(price / sqft);
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid] ?? null;
  const low = sorted[mid - 1];
  const high = sorted[mid];
  if (low === undefined || high === undefined) return null;
  return Math.round((low + high) / 2);
}

export type MarketBandStats = {
  neighborhood: string;
  peerCount: number;
  medianPricePerSqft: number | null;
  listingPricePerSqft: number | null;
  priceVsMedianPercent: number | null;
};

export function computeMarketBandStats(listing: Listing, peers: Listing[]): MarketBandStats {
  const neighborhoodPeers = peers.filter(
    (peer) => peer.neighborhood === listing.neighborhood && peer.id !== listing.id,
  );
  const peerPpsf = neighborhoodPeers
    .map((peer) => pricePerSqft(peer.price, peer.sqft))
    .filter((value): value is number => value !== null);
  const listingPpsf = pricePerSqft(listing.price, listing.sqft);
  const medianPpsf = median(peerPpsf);
  const priceVsMedianPercent =
    listingPpsf !== null && medianPpsf !== null && medianPpsf > 0
      ? Math.round(((listingPpsf - medianPpsf) / medianPpsf) * 100)
      : null;

  return {
    neighborhood: listing.neighborhood,
    peerCount: neighborhoodPeers.length,
    medianPricePerSqft: medianPpsf,
    listingPricePerSqft: listingPpsf,
    priceVsMedianPercent,
  };
}
