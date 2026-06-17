"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { validateLocationQueryInput } from "@sift/core";
import type { Listing } from "@sift/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BrowseMapPanel } from "@/components/browse/BrowseMapPanel";
import { BrowseSortControls } from "@/components/browse/BrowseSortControls";
import { UserPanel } from "@/components/browse/UserPanel";
import { ExpandableChoiceFilter } from "@/components/filters/ExpandableChoiceFilter";
import { FilterChips, buildFilterParamsFromSearchParams } from "@/components/filters/FilterChips";
import { RangeSliderFilter } from "@/components/filters/RangeSliderFilter";
import { ListingCard } from "@/components/listing/ListingCard";
import { CompareTray } from "@/components/listing/CompareTray";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";
import { useCompareShortlist } from "@/hooks/useCompareShortlist";

type ApiResponse = {
  count: number;
  listings: Listing[];
  error?: string;
  parsedQuery?: {
    neighborhoods: string[];
    confidence: number;
    unrecognizedTokens: string[];
  };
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
const DEFAULT_ORIGIN_QUERY = "San Francisco, CA";

function getParam(searchParams: URLSearchParams, key: string): string {
  return searchParams.get(key) ?? "";
}

function BrowsePageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const [queryDraft, setQueryDraft] = useState(searchParams.get("q") ?? "");
  const [openFilterKey, setOpenFilterKey] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [highlightedListingId, setHighlightedListingId] = useState<string | null>(null);
  const [originDraftQuery, setOriginDraftQuery] = useState("");
  const [originErrorMessage, setOriginErrorMessage] = useState<string | null>(null);
  const [parsedNeighborhoods, setParsedNeighborhoods] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const { ids: compareIds, toggle: toggleCompare, remove: removeCompare, isInCompare, canAddMore, clear: clearCompare } =
    useCompareShortlist();

  const returnTo = `${pathname}?${searchParams.toString()}`;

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
      originQuery: getParam(searchParams, "originQuery"),
      favoritesOnly: getParam(searchParams, "favoritesOnly") === "1",
    }),
    [searchParams],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync URL query into local draft
    setQueryDraft(filterState.query);
  }, [filterState.query]);

  useEffect(() => {
    if (filterState.sort !== "distance") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync distance origin from URL
    setOriginDraftQuery(filterState.originQuery || DEFAULT_ORIGIN_QUERY);
    setOriginErrorMessage(null);
  }, [filterState.sort, filterState.originQuery]);

  const replaceParams = useCallback(
    (updates: Record<string, string>) => {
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
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    if (searchParams.get("sort") !== "recommended") return;
    const next = new URLSearchParams(searchParams.toString());
    next.delete("sort");
    next.delete("originQuery");
    const nextQuery = next.toString();
    if (nextQuery === searchParams.toString()) return;
    router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, { scroll: false });
  }, [searchParams, pathname, router]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      replaceParams({ q: queryDraft });
    }, 300);
    return () => clearTimeout(timeout);
  }, [queryDraft, replaceParams]);

  useEffect(() => {
    async function loadFavorites() {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = (await res.json()) as { listingIds: string[] };
      setFavoriteIds(new Set(data.listingIds));
    }
    void loadFavorites();
  }, []);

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
      if (filterState.sort === "distance" && filterState.originQuery) {
        params.set("originQuery", filterState.originQuery);
      }

      const response = await fetch(`/api/listings?${params.toString()}`, { signal: controller.signal });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setListings([]);
        setErrorMessage(data.error ?? "Unable to load listings with the selected filters.");
        setLoading(false);
        return;
      }

      let results = data.listings ?? [];
      if (filterState.favoritesOnly) {
        results = results.filter((l) => favoriteIds.has(l.id));
      }

      setParsedNeighborhoods(data.parsedQuery?.neighborhoods ?? []);
      setListings(results);
      setLoading(false);
    }

    void loadListings();
    return () => controller.abort();
  }, [filterState, favoriteIds]);

  useEffect(() => {
    if (highlightedListingId && listings.some((listing) => listing.id === highlightedListingId)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- default highlight to first result
    setHighlightedListingId(listings[0]?.id ?? null);
  }, [highlightedListingId, listings]);

  useEffect(() => {
    if (!highlightedListingId) return;
    const el = cardRefs.current.get(highlightedListingId);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [highlightedListingId]);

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
    const validation = validateLocationQueryInput(originDraftQuery);
    if (!validation.ok) {
      setOriginErrorMessage(validation.error);
      return;
    }
    setOriginErrorMessage(null);
    setOriginDraftQuery(validation.normalized);
    replaceParams({ originQuery: validation.normalized });
  }

  function onSortChange(value: string): void {
    if (value === "recommended") {
      replaceParams({ sort: "", originQuery: "" });
      return;
    }
    if (value === "distance") {
      replaceParams({
        sort: value,
        originQuery: filterState.originQuery || DEFAULT_ORIGIN_QUERY,
      });
      return;
    }
    replaceParams({ sort: value, originQuery: "" });
  }

  function removeFilterChip(key: string): void {
    if (key.startsWith("hood:")) return;
    replaceParams({ [key]: "" });
  }

  return (
    <main
      data-testid="browse-page"
      style={{ width: "100%", padding: "var(--space-md)", display: "grid", gap: "var(--space-md)" }}
    >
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
            paddingBottom: filterState.sort === "distance" ? 58 : 24,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "var(--space-sm)",
              flexWrap: "wrap",
            }}
          >
            <div style={{ flex: 1, minWidth: 240 }}>
              <SmartSearchBar
                value={queryDraft}
                onChange={setQueryDraft}
                onSubmit={(value) => {
                  setQueryDraft(value);
                  replaceParams({ q: value });
                }}
              />
            </div>
            <UserPanel />
            <div
              style={{
                display: "inline-flex",
                border: "1px solid var(--surface-raised)",
                borderRadius: 999,
                overflow: "hidden",
              }}
            >
              {(["list", "map"] as const).map((mode) => {
                const selected = filterState.layout === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`layout-${mode}`}
                    onClick={() => replaceParams({ layout: mode })}
                    style={{
                      border: "none",
                      background: selected ? "var(--accent-action)" : "var(--surface)",
                      color: "var(--text-primary)",
                      padding: "6px 10px",
                      cursor: "pointer",
                      fontSize: "var(--text-xs)",
                    }}
                  >
                    {mode === "list" ? "List" : "Map + List"}
                  </button>
                );
              })}
            </div>
          </div>

          <FilterChips
            params={buildFilterParamsFromSearchParams(searchParams)}
            parsedNeighborhoods={parsedNeighborhoods}
            onRemove={removeFilterChip}
          />

          <div
            style={{
              display: "grid",
              gap: "var(--space-xs)",
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 140px))",
              justifyContent: "start",
              overflowX: "auto",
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

          <div style={{ position: "absolute", right: 0, bottom: 0, zIndex: 25 }}>
            <BrowseSortControls
              sort={filterState.sort}
              onSortChange={onSortChange}
              originDraftQuery={originDraftQuery}
              onOriginDraftQueryChange={(value) => {
                setOriginDraftQuery(value);
                if (originErrorMessage) setOriginErrorMessage(null);
              }}
              onApplyOrigin={applyOriginFromDraft}
              originErrorMessage={originErrorMessage}
            />
          </div>
        </div>
      </section>

      <div aria-live="polite" style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
        {loading ? "Loading..." : `${listings.length} home${listings.length === 1 ? "" : "s"}`}
      </div>

      <section
        style={{
          display: "grid",
          gap: "var(--space-md)",
          gridTemplateColumns: filterState.layout === "map" ? "1.1fr 1fr" : "1fr",
          alignItems: "start",
        }}
      >
        {filterState.layout === "map" ? (
          <BrowseMapPanel
            listings={listings}
            highlightedListingId={highlightedListingId}
            onSelectListing={setHighlightedListingId}
          />
        ) : null}

        <div
          style={{
            display: "grid",
            gap: "var(--space-md)",
            maxHeight: filterState.layout === "map" ? "calc(100vh - 160px)" : "none",
            overflowY: filterState.layout === "map" ? "auto" : "visible",
          }}
        >
          {loading ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-md)", justifyContent: "center" }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : null}
          {!loading && errorMessage ? <ErrorState message={errorMessage} /> : null}
          {!loading && !errorMessage && listings.length === 0 ? (
            <EmptyState
              title="No listings matched your filters"
              description="Try broadening your price range or removing a filter."
            />
          ) : null}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "var(--space-md)",
            }}
          >
            {!loading
              ? listings.map((listing, listingIndex) => (
                  <div
                    key={listing.id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(listing.id, el);
                      else cardRefs.current.delete(listing.id);
                    }}
                    style={{ padding: "var(--space-xs)", borderRadius: 16 }}
                  >
                    <ListingCard
                      listing={listing}
                      highlighted={highlightedListingId === listing.id}
                      returnTo={returnTo}
                      onSelect={() => setHighlightedListingId(listing.id)}
                      imagePriority={listingIndex < 2}
                      inCompare={isInCompare(listing.id)}
                      onToggleCompare={toggleCompare}
                      compareDisabled={!isInCompare(listing.id) && !canAddMore}
                    />
                  </div>
                ))
              : null}
          </div>
        </div>
      </section>

      <CompareTray ids={compareIds} onRemove={removeCompare} onClear={clearCompare} />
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
