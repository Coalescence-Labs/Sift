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
};

/** Below 10,000 uses grouped digits; 10,000+ uses compact k (e.g. 10k, 11.4k). */
function formatListingSqft(sqft: number): string {
  if (sqft < 10000) {
    return sqft.toLocaleString();
  }
  const k = sqft / 1000;
  const tenths = Math.round(k * 10);
  if (tenths % 10 === 0) {
    return `${tenths / 10}k`;
  }
  return `${(tenths / 10).toFixed(1)}k`;
}

export function ListingCard({ listing }: ListingCardProps) {
  const images = listing.imageUrls;
  const hasImages = images.length > 0;

  return (
    <article
      className="listing-card"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 16,
        width: "clamp(300px, 30vw, 400px)",
        display: "grid",
        overflow: "hidden",
      }}
    >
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

      <div style={{ padding: "var(--space-sm)", display: "grid", gap: "var(--space-sm)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-sm)" }}>
          <h3
            style={{
              flex: 1,
              minWidth: 0,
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
          <span style={{ color: "var(--text-primary)", fontWeight: 600, whiteSpace: "nowrap" }}>
            ${listing.price.toLocaleString()}
          </span>
        </div>
        {listing.address ? (
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "var(--text-sm)",
              lineHeight: "var(--leading-tight)",
              margin: 0,
            }}
          >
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
          <span
            style={{
              whiteSpace: "nowrap",
              fontSize: "var(--text-sm)",
              textAlign: "right",
            }}
          >
            {listing.bedrooms} bed, {listing.bathrooms} bath
            {listing.sqft != null ? ` · ${formatListingSqft(listing.sqft)} sq ft` : ""}
          </span>
        </p>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "var(--text-sm)",
            display: "grid",
            gap: 0,
            lineHeight: "var(--leading-tight)",
          }}
        >
          <span style={{ whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 500 }}>Floor:</span>{" "}
            <span style={{ opacity: 0.8 }}>{listing.flooringType ?? "Unknown"}</span>
          </span>
          <span style={{ whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 500 }}>Light:</span>{" "}
            <span style={{ opacity: 0.8 }}>{listing.lightingLevel ?? "Unknown"}</span>
          </span>
          <span style={{ whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 500 }}>Laundry:</span>{" "}
            <span style={{ opacity: 0.8 }}>
              {listing.laundryOption ? listing.laundryOption.replaceAll("_", " ") : "Unknown"}
            </span>
          </span>
        </p>
        <a
          className="listing-source-link"
          href={listing.url}
          target="_blank"
          rel="noreferrer"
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
