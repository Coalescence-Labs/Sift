"use client";

import type { Listing } from "@sift/core";
import { Chip } from "@/components/ui/Chip";

type FilterChipsProps = {
  params: Record<string, string>;
  parsedNeighborhoods?: string[];
  onRemove: (key: string) => void;
};

const LABELS: Record<string, (v: string) => string> = {
  minBeds: (v) => `${v}+ beds`,
  minBaths: (v) => `${v}+ baths`,
  minPrice: (v) => `Min $${Number(v).toLocaleString()}`,
  maxPrice: (v) => `Max $${Number(v).toLocaleString()}`,
  minSqft: (v) => `Min ${v} sqft`,
  maxSqft: (v) => `Max ${v} sqft`,
  laundryOption: (v) => `Laundry: ${v.replaceAll("_", " ")}`,
  sort: (v) => `Sort: ${v.replaceAll("_", " ")}`,
};

const SKIP_KEYS = new Set(["q", "layout", "originQuery", "originLat", "originLng", "userId", "favoritesOnly"]);

export function FilterChips({ params, parsedNeighborhoods = [], onRemove }: FilterChipsProps) {
  const chips: { key: string; label: string }[] = [];

  for (const hood of parsedNeighborhoods) {
    chips.push({ key: `hood:${hood}`, label: hood });
  }

  for (const [key, value] of Object.entries(params)) {
    if (!value || SKIP_KEYS.has(key)) continue;
    if (key === "sort" && value === "recommended") continue;
    const formatter = LABELS[key];
    chips.push({ key, label: formatter ? formatter(value) : `${key}: ${value}` });
  }

  if (chips.length === 0) return null;

  return (
    <div
      data-testid="filter-chips"
      style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-xs)" }}
      aria-label="Active filters"
    >
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          label={chip.label}
          onRemove={() => onRemove(chip.key.startsWith("hood:") ? chip.key : chip.key)}
        />
      ))}
    </div>
  );
}

export function buildFilterParamsFromSearchParams(
  searchParams: URLSearchParams,
): Record<string, string> {
  const out: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    if (value) out[key] = value;
  });
  return out;
}

export function listingMatchesNeighborhoods(listing: Listing, neighborhoods: string[]): boolean {
  if (neighborhoods.length === 0) return true;
  return neighborhoods.some((n) => listing.neighborhood.toLowerCase() === n.toLowerCase());
}
