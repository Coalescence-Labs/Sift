import type { Listing } from "@sift/core";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type ListingCardProps = {
  listing: Listing;
};

export function ListingCard({ listing }: ListingCardProps) {
  const images = listing.imageUrls.length > 0 ? listing.imageUrls : ["/placeholders/listing-fallback.svg"];

  return (
    <article
      style={{
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 16,
        padding: "var(--space-md)",
        display: "grid",
        gap: "var(--space-sm)",
      }}
    >
      <Carousel opts={{ loop: images.length > 1 }}>
        <CarouselContent>
          {images.map((src, index) => (
            <CarouselItem key={`${listing.id}-image-${index}`}>
              <div style={{ position: "relative", width: "100%", height: 220, background: "var(--surface-raised)" }}>
                <Image
                  src={src}
                  alt={`${listing.title} photo ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 700px"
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

      <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-sm)" }}>
        <h3 style={{ fontSize: "var(--text-lg)", fontWeight: 600 }}>{listing.title}</h3>
        <span style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
          ${listing.price.toLocaleString()}
        </span>
      </div>
      <p style={{ color: "var(--text-secondary)" }}>
        {listing.neighborhood} · {listing.bedrooms} bed · {listing.bathrooms} bath
      </p>
      <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
        Flooring: {listing.flooringType ?? "Unknown"} · Lighting: {listing.lightingLevel ?? "Unknown"} · Laundry:{" "}
        {listing.laundryOption ? listing.laundryOption.replace("_", " ") : "Unknown"}
      </p>
      <a
        href={listing.url}
        target="_blank"
        rel="noreferrer"
        style={{ color: "var(--accent-primary)", fontWeight: 500 }}
      >
        View source listing
      </a>
    </article>
  );
}
