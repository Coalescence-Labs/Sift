"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Listing } from "@sift/core";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { NoisyGradientPlaceholder } from "@/components/ui/NoisyGradientPlaceholder";

type ListingCardProps = {
  listing: Listing;
  highlighted?: boolean;
  returnTo?: string;
  onSelect?: () => void;
  imagePriority?: boolean;
  inCompare?: boolean;
  onToggleCompare?: (listingId: string) => void;
  compareDisabled?: boolean;
};

function formatListingSqft(sqft: number): string {
  if (sqft < 10000) return sqft.toLocaleString();
  const k = sqft / 1000;
  const tenths = Math.round(k * 10);
  if (tenths % 10 === 0) return `${tenths / 10}k`;
  return `${(tenths / 10).toFixed(1)}k`;
}

export function ListingCard({
  listing,
  highlighted = false,
  returnTo,
  onSelect,
  imagePriority = false,
  inCompare = false,
  onToggleCompare,
  compareDisabled = false,
}: ListingCardProps) {
  const images = listing.imageUrls;
  const hasImages = images.length > 0;
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    async function loadFavorites() {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = (await res.json()) as { listingIds: string[] };
      setFavorited(data.listingIds.includes(listing.id));
    }
    void loadFavorites();
  }, [listing.id]);

  async function toggleFavorite(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (favorited) {
      await fetch(`/api/favorites?listingId=${encodeURIComponent(listing.id)}`, { method: "DELETE" });
      setFavorited(false);
    } else {
      await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id }),
      });
      setFavorited(true);
    }
  }

  function handleToggleCompare(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    onToggleCompare?.(listing.id);
  }

  const detailHref = returnTo
    ? `/listing/${listing.id}?returnTo=${encodeURIComponent(returnTo)}`
    : `/listing/${listing.id}`;

  return (
    <article
      data-testid="listing-card"
      data-listing-id={listing.id}
      className="listing-card"
      onClick={onSelect}
      style={{
        background: "var(--surface)",
        border: highlighted
          ? "2px solid var(--accent-primary)"
          : "1px solid var(--surface-raised)",
        borderRadius: 16,
        width: "clamp(300px, 30vw, 400px)",
        display: "grid",
        overflow: "hidden",
        cursor: onSelect ? "pointer" : undefined,
      }}
    >
      <Link href={detailHref} style={{ display: "grid" }}>
        {hasImages ? (
          <Carousel opts={{ loop: images.length > 1 }}>
            <CarouselContent>
              {images.map((src, index) => (
                <CarouselItem key={`${listing.id}-image-${index}`}>
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "clamp(140px, 20vw, 200px)",
                      background: "var(--surface-raised)",
                      overflow: "hidden",
                    }}
                  >
                    <Image
                      src={src}
                      alt={`${listing.title} photo ${index + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 520px"
                      priority={imagePriority && index === 0}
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
          <div
            style={{
              width: "100%",
              height: "clamp(140px, 20vw, 200px)",
              background: "var(--surface-raised)",
              overflow: "hidden",
            }}
          >
            <NoisyGradientPlaceholder ariaLabel={`${listing.title} placeholder image`} />
          </div>
        )}
      </Link>

      <div style={{ padding: "var(--space-sm)", display: "grid", gap: "var(--space-sm)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-sm)" }}>
          <Link href={detailHref} style={{ flex: 1, minWidth: 0 }}>
            <h3
              style={{
                fontSize: "var(--text-base)",
                fontWeight: 600,
                lineHeight: "var(--leading-tight)",
                minHeight: "calc(var(--text-base) * 2.8)",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {listing.title}
            </h3>
          </Link>
          <div style={{ display: "flex", alignItems: "start", gap: 6 }}>
            {onToggleCompare ? (
              <button
                type="button"
                aria-label={inCompare ? "Remove from compare" : "Add to compare"}
                aria-pressed={inCompare}
                data-testid="compare-toggle"
                onClick={handleToggleCompare}
                disabled={compareDisabled}
                style={{
                  border: "none",
                  background: "transparent",
                  color: inCompare ? "var(--accent-primary)" : "var(--text-secondary)",
                  cursor: compareDisabled ? "not-allowed" : "pointer",
                  fontSize: "var(--text-sm)",
                  lineHeight: 1,
                  opacity: compareDisabled ? 0.5 : 1,
                }}
              >
                {inCompare ? "▣" : "▢"}
              </button>
            ) : null}
            <button
              type="button"
              aria-label={favorited ? "Remove favorite" : "Add favorite"}
              data-testid="favorite-toggle"
              onClick={toggleFavorite}
              style={{
                border: "none",
                background: "transparent",
                color: favorited ? "var(--accent-action)" : "var(--text-secondary)",
                cursor: "pointer",
                fontSize: "var(--text-lg)",
                lineHeight: 1,
              }}
            >
              {favorited ? "♥" : "♡"}
            </button>
            <span style={{ color: "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap" }}>
              ${listing.price.toLocaleString()}
            </span>
          </div>
        </div>
        {listing.address ? (
          <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)", margin: 0 }}>
            {listing.address}
          </p>
        ) : null}
        <p
          style={{
            color: "var(--text-secondary)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "var(--space-sm)",
          }}
        >
          <span style={{ whiteSpace: "nowrap", fontWeight: 500 }}>{listing.neighborhood}</span>
          <span style={{ whiteSpace: "nowrap", fontSize: "var(--text-sm)", textAlign: "right" }}>
            {listing.bedrooms} bed, {listing.bathrooms} bath
            {listing.sqft != null ? ` · ${formatListingSqft(listing.sqft)} sq ft` : ""}
          </span>
        </p>
        <a
          className="listing-source-link"
          href={listing.url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{
            color: "var(--accent-primary)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-link-subtle)",
            fontVariationSettings: "var(--font-variation-link-subtle)",
          }}
        >
          View source listing
        </a>
      </div>
    </article>
  );
}
