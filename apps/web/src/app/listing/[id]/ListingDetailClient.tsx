"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Listing } from "@sift/core";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { NoisyGradientPlaceholder } from "@/components/ui/NoisyGradientPlaceholder";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";

type PageProps = { params: Promise<{ id: string }> };

export default function ListingDetailClient({ params }: PageProps) {
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") ?? "/browse";
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listingId, setListingId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);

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
    if (!listingId) return;
    async function loadFav() {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = (await res.json()) as { listingIds: string[] };
      setFavorited(data.listingIds.includes(listingId!));
    }
    void loadFav();
  }, [listingId]);

  async function toggleFavorite() {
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
  }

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

  const images = listing.imageUrls;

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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-sm)" }}>
        <Link href={returnTo} style={{ color: "var(--accent-primary)", fontSize: "var(--text-sm)" }}>
          ← Back to results
        </Link>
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

      {images.length > 0 ? (
        <Carousel opts={{ loop: images.length > 1 }}>
          <CarouselContent>
            {images.map((src, index) => (
              <CarouselItem key={`${listing.id}-${index}`}>
                <div style={{ position: "relative", width: "100%", height: 360, borderRadius: 16, overflow: "hidden" }}>
                  <Image
                    src={src}
                    alt={`${listing.title} ${index + 1}`}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 768px) 100vw, 960px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {images.length > 1 ? (
            <>
              <CarouselPrevious />
              <CarouselNext />
            </>
          ) : null}
        </Carousel>
      ) : (
        <div style={{ height: 360, borderRadius: 16, overflow: "hidden" }}>
          <NoisyGradientPlaceholder ariaLabel={`${listing.title} placeholder`} />
        </div>
      )}

      <div style={{ display: "grid", gap: "var(--space-sm)" }}>
        <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 600 }}>{listing.title}</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          {listing.neighborhood}
          {listing.address ? ` · ${listing.address}` : ""}
        </p>
        <p style={{ fontSize: "var(--text-lg)", fontWeight: 600 }}>${listing.price.toLocaleString()}/mo</p>
      </div>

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

      <a
        href={listing.url}
        target="_blank"
        rel="noreferrer"
        style={{ color: "var(--accent-primary)", fontWeight: 600 }}
      >
        View source listing ({listing.source})
      </a>
    </main>
  );
}
