"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import type { Listing } from "@sift/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BrowseSortControls } from "@/components/browse/BrowseSortControls";
import { MockMapPanel } from "@/components/browse/MockMapPanel";
import { ExpandableChoiceFilter } from "@/components/filters/ExpandableChoiceFilter";
import { RangeSliderFilter } from "@/components/filters/RangeSliderFilter";
import { ListingCard } from "@/components/listing/ListingCard";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";

type ApiResponse = {
  count: number;
  listings: Listing[];
  error?: string;
};

type LayoutMode = "list" | "map";

const bedOptions = [
  { label: "1+", value: "1" },
  { label: "2+", value: "2" },
  { label: "3+", value: "3" },
  { label: "4+", value: "4" },
  { label: "5+", value: "5" },
];

const bathOptions = [
  { label: "1+", value: "1" },
  { label: "1.5+", value: "1.5" },
  { label: "2+", value: "2" },
  { label: "3+", value: "3" },
  { label: "4+", value: "4" },
];

const laundryOptions = [
  { label: "In unit", value: "in_unit" },
  { label: "On site", value: "on_site" },
  { label: "None", value: "none" },
];

const PRICE_MIN_BOUND = 1000;
const PRICE_MAX_BOUND = 10000;
const PRICE_STEP = 50;
const SQFT_MIN_BOUND = 200;
const SQFT_MAX_BOUND = 5000;
const SQFT_STEP = 25;

const DEFAULT_ORIGIN_LAT = "37.7749";
const DEFAULT_ORIGIN_LNG = "-122.4194";

function getParam(searchParams: URLSearchParams, key: string): string {
  return searchParams.get(key) ?? "";
}

function BrowsePageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [queryDraft, setQueryDraft] = useState(searchParams.get("q") ?? "");
  const [openFilterKey, setOpenFilterKey] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [highlightedListingId, setHighlightedListingId] = useState<string | null>(null);
  const [originDraftLat, setOriginDraftLat] = useState("");
  const [originDraftLng, setOriginDraftLng] = useState("");

  const filterState = useMemo(
    () => ({
      query: getParam(searchParams, "q"),
      minBeds: getParam(searchParams, "minBeds"),
      minBaths: getParam(searchParams, "minBaths"),
      minPrice: getParam(searchParams, "minPrice"),
      maxPrice: getParam(searchParams, "maxPrice"),
      minSqft: getParam(searchParams, "minSqft"),
      maxSqft: getParam(searchParams, "maxSqft"),
      laundryOption: getParam(searchParams, "laundryOption"),
      layout: (getParam(searchParams, "layout") === "map" ? "map" : "list") as LayoutMode,
      sort: getParam(searchParams, "sort") || "recommended",
      originLat: getParam(searchParams, "originLat"),
      originLng: getParam(searchParams, "originLng"),
    }),
    [searchParams],
  );

  useEffect(() => {
    setQueryDraft(filterState.query);
  }, [filterState.query]);

  useEffect(() => {
    if (filterState.sort !== "distance") return;
    setOriginDraftLat(filterState.originLat || DEFAULT_ORIGIN_LAT);
    setOriginDraftLng(filterState.originLng || DEFAULT_ORIGIN_LNG);
  }, [filterState.sort, filterState.originLat, filterState.originLng]);

  function replaceParams(updates: Record<string, string>): void {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === "") next.delete(key);
      else next.set(key, value);
    }
    if (next.get("layout") === "list") next.delete("layout");

    const nextQuery = next.toString();
    const currentQuery = searchParams.toString();
    if (nextQuery === currentQuery) return;

    router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, { scroll: false });
  }

  /** Drop redundant `sort=recommended` and unused origin params from the URL. */
  useEffect(() => {
    if (searchParams.get("sort") !== "recommended") return;
    const next = new URLSearchParams(searchParams.toString());
    next.delete("sort");
    next.delete("originLat");
    next.delete("originLng");
    const nextQuery = next.toString();
    if (nextQuery === searchParams.toString()) return;
    router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, { scroll: false });
  }, [searchParams, pathname, router]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      replaceParams({ q: queryDraft });
    }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryDraft]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadListings() {
      setLoading(true);
      setErrorMessage(null);

      const params = new URLSearchParams();
      if (filterState.query) params.set("q", filterState.query);
      if (filterState.minBeds) params.set("minBeds", filterState.minBeds);
      if (filterState.minBaths) params.set("minBaths", filterState.minBaths);
      if (filterState.minPrice) params.set("minPrice", filterState.minPrice);
      if (filterState.maxPrice) params.set("maxPrice", filterState.maxPrice);
      if (filterState.minSqft) params.set("minSqft", filterState.minSqft);
      if (filterState.maxSqft) params.set("maxSqft", filterState.maxSqft);
      if (filterState.laundryOption) params.set("laundryOption", filterState.laundryOption);
      if (filterState.sort !== "recommended") params.set("sort", filterState.sort);
      if (filterState.sort === "distance") {
        if (filterState.originLat) params.set("originLat", filterState.originLat);
        if (filterState.originLng) params.set("originLng", filterState.originLng);
      }
      params.set("userId", "demo-user");

      const response = await fetch(`/api/listings?${params.toString()}`, { signal: controller.signal });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setListings([]);
        setErrorMessage(data.error ?? "Unable to load listings with the selected filters.");
        setLoading(false);
        return;
      }

      setListings(data.listings ?? []);
      setLoading(false);
    }

    void loadListings();
    return () => controller.abort();
  }, [filterState]);

  useEffect(() => {
    if (highlightedListingId && listings.some((listing) => listing.id === highlightedListingId)) return;
    setHighlightedListingId(listings[0]?.id ?? null);
  }, [highlightedListingId, listings]);

  function isOpen(key: string): boolean {
    return openFilterKey === key;
  }

  function toggleOpen(key: string, open: boolean): void {
    setOpenFilterKey(open ? key : null);
  }

  function formatPrice(value: number): string {
    return `$${value.toLocaleString()}`;
  }

  function applyOriginFromDraft(): void {
    const lat = parseFloat(originDraftLat);
    const lng = parseFloat(originDraftLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    replaceParams({ originLat: String(lat), originLng: String(lng) });
  }

  function onSortChange(value: string): void {
    if (value === "recommended") {
      replaceParams({ sort: "", originLat: "", originLng: "" });
      return;
    }
    if (value === "distance") {
      replaceParams({
        sort: value,
        originLat: filterState.originLat || DEFAULT_ORIGIN_LAT,
        originLng: filterState.originLng || DEFAULT_ORIGIN_LNG,
      });
      return;
    }
    replaceParams({ sort: value, originLat: "", originLng: "" });
  }

  return (
    <main style={{ width: "100%", padding: "var(--space-md)", display: "grid", gap: "var(--space-md)" }}>
      <section
        style={{
          position: "sticky",
          top: "var(--space-sm)",
          zIndex: 40,
          background: "color-mix(in srgb, var(--base) 92%, transparent)",
          backdropFilter: "blur(6px)",
          border: "1px solid var(--surface-raised)",
          borderRadius: 14,
          padding: "var(--space-sm)",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "grid",
            gap: "var(--space-sm)",
            paddingBottom: filterState.sort === "distance" ? 46 : 24,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-sm)" }}>
            <SmartSearchBar
              value={queryDraft}
              onChange={setQueryDraft}
              onSubmit={(value) => {
                setQueryDraft(value);
                replaceParams({ q: value });
              }}
            />
            <div
              style={{
                display: "inline-flex",
                border: "1px solid var(--surface-raised)",
                borderRadius: 999,
                overflow: "hidden",
                alignSelf: "start",
              }}
            >
              {(["list", "map"] as const).map((mode) => {
                const selected = filterState.layout === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => replaceParams({ layout: mode })}
                    style={{
                      border: "none",
                      background: selected ? "var(--accent-action)" : "var(--surface)",
                      color: "var(--text-primary)",
                      padding: "6px 10px",
                      cursor: "pointer",
                      fontSize: "var(--text-xs)",
                      userSelect: "none",
                    }}
                  >
                    {mode === "list" ? "List" : "Map + List"}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gap: "var(--space-xs)",
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 140px))",
              justifyContent: "start",
              paddingRight: "clamp(88px, 22vw, 168px)",
            }}
          >
            <ExpandableChoiceFilter
              label="Beds"
              value={filterState.minBeds}
              onChange={(value) => replaceParams({ minBeds: value })}
              options={bedOptions}
              open={isOpen("beds")}
              onOpenChange={(open) => toggleOpen("beds", open)}
            />
            <ExpandableChoiceFilter
              label="Baths"
              value={filterState.minBaths}
              onChange={(value) => replaceParams({ minBaths: value })}
              options={bathOptions}
              open={isOpen("baths")}
              onOpenChange={(open) => toggleOpen("baths", open)}
            />
            <RangeSliderFilter
              label="Price"
              minValue={filterState.minPrice}
              maxValue={filterState.maxPrice}
              onMinChange={(value) => replaceParams({ minPrice: value })}
              onMaxChange={(value) => replaceParams({ maxPrice: value })}
              minBound={PRICE_MIN_BOUND}
              maxBound={PRICE_MAX_BOUND}
              step={PRICE_STEP}
              formatValue={formatPrice}
              open={isOpen("price")}
              onOpenChange={(open) => toggleOpen("price", open)}
            />
            <RangeSliderFilter
              label="Sqft"
              minValue={filterState.minSqft}
              maxValue={filterState.maxSqft}
              onMinChange={(value) => replaceParams({ minSqft: value })}
              onMaxChange={(value) => replaceParams({ maxSqft: value })}
              minBound={SQFT_MIN_BOUND}
              maxBound={SQFT_MAX_BOUND}
              step={SQFT_STEP}
              formatValue={(value) => value.toString()}
              open={isOpen("sqft")}
              onOpenChange={(open) => toggleOpen("sqft", open)}
            />
            <ExpandableChoiceFilter
              label="Laundry"
              value={filterState.laundryOption}
              onChange={(value) => replaceParams({ laundryOption: value })}
              options={laundryOptions}
              open={isOpen("laundry")}
              onOpenChange={(open) => toggleOpen("laundry", open)}
            />
          </div>

          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              zIndex: 25,
            }}
          >
            <BrowseSortControls
              sort={filterState.sort}
              onSortChange={onSortChange}
              originDraftLat={originDraftLat}
              originDraftLng={originDraftLng}
              onOriginDraftLatChange={setOriginDraftLat}
              onOriginDraftLngChange={setOriginDraftLng}
              onApplyOrigin={applyOriginFromDraft}
            />
          </div>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gap: "var(--space-md)",
          gridTemplateColumns: filterState.layout === "map" ? "1.1fr 1fr" : "1fr",
          transition: "grid-template-columns 220ms ease",
          alignItems: "start",
        }}
      >
        {filterState.layout === "map" ? (
          <div style={{ opacity: 1, transition: "opacity 220ms ease" }}>
            <MockMapPanel
              listings={listings}
              highlightedListingId={highlightedListingId}
              onSelectListing={setHighlightedListingId}
            />
          </div>
        ) : null}

        <div
          style={{
            display: "grid",
            gap: "var(--space-md)",
            maxHeight: filterState.layout === "map" ? "calc(100vh - 160px)" : "none",
            overflowY: filterState.layout === "map" ? "auto" : "visible",
            paddingRight: filterState.layout === "map" ? "var(--space-xs)" : 0,
          }}
        >
          {loading ? <p style={{ color: "var(--text-secondary)" }}>Loading listings...</p> : null}
          {!loading && errorMessage ? <p style={{ color: "var(--accent-alert)" }}>{errorMessage}</p> : null}
          {!loading && listings.length === 0 ? (
            <p style={{ color: "var(--text-secondary)" }}>No listings matched your filters yet.</p>
          ) : null}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignContent: "flex-start",
              gap: "var(--space-md)",
            }}
          >
            {listings.map((listing) => (
              <div
                key={listing.id}
                style={{
                  padding: "var(--space-xs)",
                  borderRadius: 16,
                }}
              >
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <main style={{ width: "100%", padding: "var(--space-md)", color: "var(--text-secondary)" }}>
          Loading browse experience...
        </main>
      }
    >
      <BrowsePageClient />
    </Suspense>
  );
}
