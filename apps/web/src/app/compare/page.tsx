"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { Listing } from "@sift/core";
import { useSearchParams } from "next/navigation";
import { ListingComparePanel } from "@/components/listing/ListingComparePanel";
import { ErrorState } from "@/components/ui/ErrorState";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";
import { parseCompareIdsParam } from "@/lib/compareShortlist";

function ComparePageClient() {
  const searchParams = useSearchParams();
  const ids = useMemo(() => parseCompareIdsParam(searchParams.get("ids")), [searchParams]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset compare state when shortlist is invalid
      setListings([]);
      setLoading(false);
      setError("Select at least two listings to compare.");
      return;
    }

    async function load() {
      setLoading(true);
      setError(null);
      const results = await Promise.all(
        ids.map(async (id) => {
          const res = await fetch(`/api/listings/${id}`);
          if (!res.ok) return null;
          const data = (await res.json()) as { listing: Listing };
          return data.listing;
        }),
      );
      const found = results.filter((item): item is Listing => item !== null);
      if (found.length < 2) {
        setError("Could not load enough listings to compare.");
        setListings([]);
      } else {
        setListings(found);
      }
      setLoading(false);
    }

    void load();
  }, [ids]);

  if (loading) {
    return (
      <main style={{ padding: "var(--space-md)", display: "grid", placeItems: "center" }}>
        <ListingCardSkeleton />
      </main>
    );
  }

  if (error) {
    return (
      <main style={{ padding: "var(--space-md)", display: "grid", gap: "var(--space-md)" }}>
        <ErrorState message={error} />
        <Link href="/browse" style={{ color: "var(--accent-primary)" }}>
          Back to browse
        </Link>
      </main>
    );
  }

  return (
    <main
      data-testid="compare-page"
      style={{
        width: "min(1100px, 100%)",
        margin: "0 auto",
        padding: "var(--space-lg) var(--space-md)",
        display: "grid",
        gap: "var(--space-lg)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-sm)" }}>
        <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 600 }}>Compare listings</h1>
        <Link href="/browse" style={{ color: "var(--accent-primary)", fontSize: "var(--text-sm)" }}>
          ← Back to browse
        </Link>
      </div>
      <ListingComparePanel listings={listings} />
    </main>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<main style={{ padding: "var(--space-md)" }}>Loading comparison...</main>}>
      <ComparePageClient />
    </Suspense>
  );
}
