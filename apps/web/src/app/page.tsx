"use client";

import { useEffect, useState } from "react";
import type { Listing } from "@sift/core";
import { ExpandableChoiceFilter } from "@/components/filters/ExpandableChoiceFilter";
import { ExpandableRangeFilter } from "@/components/filters/ExpandableRangeFilter";
import { ListingCard } from "@/components/listing/ListingCard";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";

type ApiResponse = {
  count: number;
  listings: Listing[];
};

const bedOptions = [
  { label: "0", value: "0" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3+", value: "3" },
];

const bathOptions = [
  { label: "0", value: "0" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3+", value: "3" },
];

const priceOptions = [
  { label: "$2k", value: "2000" },
  { label: "$3k", value: "3000" },
  { label: "$4k", value: "4000" },
  { label: "$5k", value: "5000" },
  { label: "$6k+", value: "6000" },
];

const sqftOptions = [
  { label: "500", value: "500" },
  { label: "750", value: "750" },
  { label: "1000", value: "1000" },
  { label: "1250", value: "1250" },
  { label: "1500+", value: "1500" },
];

const laundryOptions = [
  { label: "In unit", value: "in_unit" },
  { label: "On site", value: "on_site" },
  { label: "None", value: "none" },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [minBeds, setMinBeds] = useState("");
  const [maxBeds, setMaxBeds] = useState("");
  const [minBaths, setMinBaths] = useState("");
  const [maxBaths, setMaxBaths] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minSqft, setMinSqft] = useState("");
  const [maxSqft, setMaxSqft] = useState("");
  const [laundryOption, setLaundryOption] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadListings() {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (minBeds) params.set("minBeds", minBeds);
      if (maxBeds) params.set("maxBeds", maxBeds);
      if (minBaths) params.set("minBaths", minBaths);
      if (maxBaths) params.set("maxBaths", maxBaths);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (minSqft) params.set("minSqft", minSqft);
      if (maxSqft) params.set("maxSqft", maxSqft);
      if (laundryOption) params.set("laundryOption", laundryOption);
      params.set("userId", "demo-user");

      const response = await fetch(`/api/listings?${params.toString()}`, { signal: controller.signal });
      const data = (await response.json()) as ApiResponse;
      setListings(data.listings ?? []);
      setLoading(false);
    }

    void loadListings();
    return () => controller.abort();
  }, [query, minBeds, maxBeds, minBaths, maxBaths, minPrice, maxPrice, minSqft, maxSqft, laundryOption]);

  return (
    <main
      style={{
        width: "min(1100px, 100%)",
        margin: "0 auto",
        padding: "var(--space-xl) var(--space-md)",
        display: "grid",
        gap: "var(--space-lg)",
      }}
    >
      <header style={{ display: "grid", gap: "var(--space-sm)" }}>
        <p style={{ color: "var(--accent-primary)", fontSize: "var(--text-sm)" }}>SIFT · SAN FRANCISCO</p>
        <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 600 }}>
          Discover your next home with AI-guided search
        </h1>
        <p style={{ color: "var(--text-secondary)", maxWidth: 680 }}>
          Start with natural language, then refine using structured filters. Results combine official feeds and
          realistic SF prototyping data.
        </p>
      </header>

      <section style={{ background: "var(--surface)", borderRadius: 20, padding: "var(--space-md)", display: "grid", gap: "var(--space-md)" }}>
        <SmartSearchBar onSubmit={setQuery} />
        <div style={{ display: "grid", gap: "var(--space-sm)", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
          <ExpandableRangeFilter
            label="Beds"
            minValue={minBeds}
            maxValue={maxBeds}
            onMinChange={setMinBeds}
            onMaxChange={setMaxBeds}
            options={bedOptions}
          />
          <ExpandableRangeFilter
            label="Baths"
            minValue={minBaths}
            maxValue={maxBaths}
            onMinChange={setMinBaths}
            onMaxChange={setMaxBaths}
            options={bathOptions}
          />
          <ExpandableRangeFilter
            label="Price"
            minValue={minPrice}
            maxValue={maxPrice}
            onMinChange={setMinPrice}
            onMaxChange={setMaxPrice}
            options={priceOptions}
          />
          <ExpandableRangeFilter
            label="Sqft"
            minValue={minSqft}
            maxValue={maxSqft}
            onMinChange={setMinSqft}
            onMaxChange={setMaxSqft}
            options={sqftOptions}
          />
          <ExpandableChoiceFilter
            label="Laundry"
            value={laundryOption}
            onChange={setLaundryOption}
            options={laundryOptions}
          />
        </div>
      </section>

      <section style={{ display: "grid", gap: "var(--space-md)" }}>
        {loading ? <p style={{ color: "var(--text-secondary)" }}>Loading listings...</p> : null}
        {!loading && listings.length === 0 ? (
          <p style={{ color: "var(--text-secondary)" }}>No listings matched your filters yet.</p>
        ) : null}
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </section>
    </main>
  );
}
