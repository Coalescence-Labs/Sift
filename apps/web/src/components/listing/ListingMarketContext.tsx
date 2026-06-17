import type { Listing } from "@sift/core";
import { computeMarketBandStats, daysOnMarket, pricePerSqft } from "@/lib/listingStats";

type ListingMarketContextProps = {
  listing: Listing;
  peers?: Listing[];
};

export function ListingMarketContext({ listing, peers = [] }: ListingMarketContextProps) {
  const dom = daysOnMarket(listing.listedAt);
  const ppsf = pricePerSqft(listing.price, listing.sqft);
  const band = computeMarketBandStats(listing, peers);

  return (
    <section
      aria-label="Price and market context"
      data-testid="listing-market-context"
      style={{
        display: "grid",
        gap: "var(--space-sm)",
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 14,
        padding: "var(--space-md)",
      }}
    >
      <h2 style={{ fontSize: "var(--text-base)", fontWeight: 600, margin: 0 }}>Market context</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "var(--space-sm)",
        }}
      >
        <Stat label="Days on market" value={`${dom} day${dom === 1 ? "" : "s"}`} />
        <Stat label="Price / sq ft" value={ppsf !== null ? `$${ppsf}/mo` : "—"} />
        <Stat label="Listed" value={new Date(listing.listedAt).toLocaleDateString()} />
        {band.peerCount > 0 ? (
          <Stat
            label={`${band.neighborhood} median $/sqft`}
            value={band.medianPricePerSqft !== null ? `$${band.medianPricePerSqft}` : "—"}
          />
        ) : null}
      </div>
      {band.priceVsMedianPercent !== null ? (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
          This listing is{" "}
          <strong style={{ color: "var(--text-primary)" }}>
            {band.priceVsMedianPercent > 0 ? `${band.priceVsMedianPercent}% above` : `${Math.abs(band.priceVsMedianPercent)}% below`}
          </strong>{" "}
          the neighborhood median price per sq ft ({band.peerCount} peer listing
          {band.peerCount === 1 ? "" : "s"}).
        </p>
      ) : (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
          Neighborhood comparison uses available sq ft data from similar listings — not MLS comps.
        </p>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "var(--base)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 10,
        padding: "var(--space-sm)",
      }}
    >
      <div style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>{label}</div>
      <div style={{ fontWeight: 600 }}>{value}</div>
    </div>
  );
}
