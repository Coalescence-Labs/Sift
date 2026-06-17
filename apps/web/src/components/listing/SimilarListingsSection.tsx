"use client";

import type { Listing } from "@sift/core";
import { useEffect, useState } from "react";
import { ListingCard } from "@/components/listing/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";

type SimilarListingsSectionProps = {
  listingId: string;
  returnTo?: string;
};

export function SimilarListingsSection({ listingId, returnTo }: SimilarListingsSectionProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch(`/api/listings/${listingId}/similar`);
      if (!res.ok) {
        setListings([]);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { listings: Listing[] };
      setListings(data.listings ?? []);
      setLoading(false);
    }
    void load();
  }, [listingId]);

  if (!loading && listings.length === 0) return null;

  return (
    <section
      aria-label="Similar listings"
      data-testid="similar-listings"
      style={{ display: "grid", gap: "var(--space-md)" }}
    >
      <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, margin: 0 }}>Similar listings</h2>
      {loading ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-md)" }}>
          <ListingCardSkeleton />
          <ListingCardSkeleton />
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-md)" }}>
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} returnTo={returnTo} />
          ))}
        </div>
      )}
    </section>
  );
}
