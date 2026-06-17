import type { Listing } from "@sift/core";
import Link from "next/link";
import { daysOnMarket, pricePerSqft } from "@/lib/listingStats";

type ListingComparePanelProps = {
  listings: Listing[];
  returnTo?: string;
};

const ROWS: Array<{ key: keyof Listing | "daysOnMarket" | "pricePerSqft"; label: string }> = [
  { key: "price", label: "Rent" },
  { key: "daysOnMarket", label: "Days on market" },
  { key: "pricePerSqft", label: "Price / sq ft" },
  { key: "bedrooms", label: "Bedrooms" },
  { key: "bathrooms", label: "Bathrooms" },
  { key: "sqft", label: "Sq ft" },
  { key: "neighborhood", label: "Neighborhood" },
  { key: "laundryOption", label: "Laundry" },
  { key: "flooringType", label: "Flooring" },
  { key: "lightingLevel", label: "Light" },
];

function formatCell(listing: Listing, key: (typeof ROWS)[number]["key"]): string {
  if (key === "daysOnMarket") {
    const dom = daysOnMarket(listing.listedAt);
    return `${dom} day${dom === 1 ? "" : "s"}`;
  }
  if (key === "pricePerSqft") {
    const ppsf = pricePerSqft(listing.price, listing.sqft);
    return ppsf !== null ? `$${ppsf}` : "—";
  }
  const value = listing[key];
  if (value === undefined || value === null) return "—";
  if (key === "price") return `$${listing.price.toLocaleString()}/mo`;
  if (key === "laundryOption" && typeof value === "string") return value.replaceAll("_", " ");
  return String(value);
}

export function ListingComparePanel({ listings, returnTo }: ListingComparePanelProps) {
  if (listings.length < 2) return null;

  return (
    <section
      aria-label="Listing comparison"
      data-testid="listing-compare-panel"
      style={{
        display: "grid",
        gap: "var(--space-sm)",
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 14,
        padding: "var(--space-md)",
        overflowX: "auto",
      }}
    >
      <h2 style={{ fontSize: "var(--text-base)", fontWeight: 600, margin: 0 }}>
        Compare shortlist ({listings.length})
      </h2>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--text-sm)" }}>
        <thead>
          <tr>
            <th scope="col" style={{ textAlign: "left", padding: "8px", color: "var(--text-secondary)" }}>
              Attribute
            </th>
            {listings.map((listing) => (
              <th key={listing.id} scope="col" style={{ textAlign: "left", padding: "8px", minWidth: 160 }}>
                <Link
                  href={
                    returnTo
                      ? `/listing/${listing.id}?returnTo=${encodeURIComponent(returnTo)}`
                      : `/listing/${listing.id}`
                  }
                  style={{ color: "var(--accent-primary)", fontWeight: 600 }}
                >
                  {listing.title}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.key} style={{ borderTop: "1px solid var(--surface-raised)" }}>
              <th scope="row" style={{ textAlign: "left", padding: "8px", color: "var(--text-secondary)" }}>
                {row.label}
              </th>
              {listings.map((listing) => (
                <td key={`${listing.id}-${row.key}`} style={{ padding: "8px" }}>
                  {formatCell(listing, row.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
