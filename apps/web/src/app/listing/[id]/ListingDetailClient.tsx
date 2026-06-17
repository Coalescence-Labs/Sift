"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Listing } from "@sift/core";
import { useSearchParams } from "next/navigation";
import { ListingCommuteSection } from "@/components/listing/ListingCommuteSection";
import { ListingComparePanel } from "@/components/listing/ListingComparePanel";
import { ListingGallery } from "@/components/listing/ListingGallery";
import { ListingMarketContext } from "@/components/listing/ListingMarketContext";
import { MobileStickyCtaBar } from "@/components/listing/MobileStickyCtaBar";
import { SimilarListingsSection } from "@/components/listing/SimilarListingsSection";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";
import { useCompareShortlist } from "@/hooks/useCompareShortlist";
import { parseCompareIdsParam } from "@/lib/compareShortlist";

type PageProps = { params: Promise<{ id: string }> };

export default function ListingDetailClient({ params }: PageProps) {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") ?? "/browse";
  const compareParamIds = parseCompareIdsParam(searchParams.get("compare"));
  const { ids: compareIds, toggle: toggleCompare, isInCompare, canAddMore } = useCompareShortlist();

  const [listing, setListing] = useState<Listing | null>(null);
  const [peerListings, setPeerListings] = useState<Listing[]>([]);
  const [compareListings, setCompareListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listingId, setListingId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);

  const activeCompareIds = useMemo(() => {
    const merged = compareParamIds.length >= 2 ? compareParamIds : compareIds;
    if (!listingId) return merged;
    if (!merged.includes(listingId)) return [...merged, listingId].slice(0, 4);
    return merged;
  }, [compareParamIds, compareIds, listingId]);

  useEffect(() => {
    void params.then((p) => setListingId(p.id));
  }, [params]);

  useEffect(() => {
    if (!listingId) return;

    async function load() {
      setLoading(true);
      const res = await fetch(`/api/listings/${listingId}`);
      if (!res.ok) {
        setError("Listing not found");
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { listing: Listing };
      setListing(data.listing);
      setLoading(false);

      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "listing_view", listingId }),
      });
    }

    void load();
  }, [listingId]);

  useEffect(() => {
    if (!listing) return;
    const neighborhood = listing.neighborhood;
    async function loadPeers() {
      const res = await fetch(`/api/listings?q=${encodeURIComponent(neighborhood)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { listings: Listing[] };
      setPeerListings(data.listings ?? []);
    }
    void loadPeers();
  }, [listing]);

  useEffect(() => {
    if (activeCompareIds.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear compare panel when shortlist shrinks
      setCompareListings([]);
      return;
    }

    async function loadCompareListings() {
      const results = await Promise.all(
        activeCompareIds.map(async (id) => {
          const res = await fetch(`/api/listings/${id}`);
          if (!res.ok) return null;
          const data = (await res.json()) as { listing: Listing };
          return data.listing;
        }),
      );
      setCompareListings(results.filter((item): item is Listing => item !== null));
    }

    void loadCompareListings();
  }, [activeCompareIds]);

  useEffect(() => {
    if (!listingId) return;
    async function loadFav() {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = (await res.json()) as { listingIds: string[] };
      setFavorited(data.listingIds.includes(listingId!));
    }
    void loadFav();
  }, [listingId]);

  const toggleFavorite = useCallback(async () => {
    if (!listingId) return;
    if (favorited) {
      await fetch(`/api/favorites?listingId=${encodeURIComponent(listingId)}`, { method: "DELETE" });
      setFavorited(false);
    } else {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      setFavorited(true);
    }
  }, [favorited, listingId]);

  const handleToggleCompare = useCallback(() => {
    if (!listingId) return;
    toggleCompare(listingId);
  }, [listingId, toggleCompare]);

  if (loading) {
    return (
      <main style={{ padding: "var(--space-md)", display: "grid", placeItems: "center" }}>
        <ListingCardSkeleton />
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main style={{ padding: "var(--space-md)" }}>
        <ErrorState message={error ?? "Unable to load listing"} />
        <Link href={returnTo} style={{ color: "var(--accent-primary)", marginTop: "var(--space-md)", display: "block" }}>
          Back to results
        </Link>
      </main>
    );
  }

  const inCompare = listingId ? isInCompare(listingId) : false;

  return (
    <main
      id="main-content"
      data-testid="listing-detail"
      style={{
        width: "min(960px, 100%)",
        margin: "0 auto",
        padding: "var(--space-lg) var(--space-md)",
        display: "grid",
        gap: "var(--space-lg)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Link href={returnTo} style={{ color: "var(--accent-primary)", fontSize: "var(--text-sm)" }}>
          ← Back to results
        </Link>
        <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
          <Button
            type="button"
            variant={inCompare ? "primary" : "secondary"}
            onClick={handleToggleCompare}
            disabled={!inCompare && !canAddMore}
            data-testid="detail-compare"
            aria-label={inCompare ? "Remove from compare" : "Add to compare"}
          >
            {inCompare ? "In compare" : "Add to compare"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void toggleFavorite()}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            data-testid="detail-favorite"
          >
            {favorited ? "♥ Favorited" : "♡ Add to favorites"}
          </Button>
        </div>
      </div>

      <ListingGallery title={listing.title} images={listing.imageUrls} />

      <div style={{ display: "grid", gap: "var(--space-sm)" }}>
        <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 600 }}>{listing.title}</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          {listing.neighborhood}
          {listing.address ? ` · ${listing.address}` : ""}
        </p>
        <p style={{ fontSize: "var(--text-lg)", fontWeight: 600 }}>${listing.price.toLocaleString()}/mo</p>
      </div>

      <ListingMarketContext listing={listing} peers={peerListings} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "var(--space-sm)",
        }}
      >
        {[
          ["Bedrooms", listing.bedrooms],
          ["Bathrooms", listing.bathrooms],
          ["Sq ft", listing.sqft ?? "—"],
          ["Floor", listing.flooringType ?? "Unknown"],
          ["Light", listing.lightingLevel ?? "Unknown"],
          ["Laundry", listing.laundryOption?.replaceAll("_", " ") ?? "Unknown"],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--surface-raised)",
              borderRadius: 12,
              padding: "var(--space-sm)",
            }}
          >
            <div style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>{label}</div>
            <div style={{ fontWeight: 600 }}>{value}</div>
          </div>
        ))}
      </div>

      <ListingCommuteSection listing={listing} />

      {compareListings.length >= 2 ? (
        <ListingComparePanel listings={compareListings} returnTo={returnTo} />
      ) : null}

      <SimilarListingsSection listingId={listing.id} returnTo={returnTo} />

      <a
        href={listing.url}
        target="_blank"
        rel="noreferrer"
        style={{ color: "var(--accent-primary)", fontWeight: 600 }}
      >
        View source listing ({listing.source})
      </a>

      <MobileStickyCtaBar
        favorited={favorited}
        inCompare={inCompare}
        compareDisabled={!inCompare && !canAddMore}
        sourceUrl={listing.url}
        sourceLabel="Source"
        onToggleFavorite={() => void toggleFavorite()}
        onToggleCompare={handleToggleCompare}
      />
    </main>
  );
}
