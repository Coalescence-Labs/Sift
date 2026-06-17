"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { NoisyGradientPlaceholder } from "@/components/ui/NoisyGradientPlaceholder";

type ListingGalleryProps = {
  title: string;
  images: string[];
};

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const openLightbox = useCallback((index: number) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    previousFocusRef.current?.focus();
  }, []);

  const showPrevious = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  }, [images.length]);

  const showNext = useCallback(() => {
    if (images.length <= 1) return;
    setActiveIndex((index) => (index + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, closeLightbox, showNext, showPrevious]);

  if (images.length === 0) {
    return (
      <div style={{ height: 360, borderRadius: 16, overflow: "hidden" }}>
        <NoisyGradientPlaceholder ariaLabel={`${title} placeholder`} />
      </div>
    );
  }

  return (
    <>
      <Carousel opts={{ loop: images.length > 1 }}>
        <CarouselContent>
          {images.map((src, index) => (
            <CarouselItem key={`${title}-${index}`}>
              <button
                type="button"
                aria-label={`Open fullscreen photo ${index + 1} of ${images.length}`}
                onClick={() => openLightbox(index)}
                style={{
                  position: "relative",
                  width: "100%",
                  height: 360,
                  borderRadius: 16,
                  overflow: "hidden",
                  border: "none",
                  padding: 0,
                  cursor: "zoom-in",
                  display: "block",
                }}
              >
                <Image
                  src={src}
                  alt={`${title} ${index + 1}`}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 768px) 100vw, 960px"
                  style={{ objectFit: "cover" }}
                />
              </button>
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

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0, 0, 0, 0.92)",
            display: "grid",
            gridTemplateRows: "auto 1fr auto",
            gap: "var(--space-sm)",
            padding: "var(--space-md)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-primary)", fontSize: "var(--text-sm)" }}>
              Photo {activeIndex + 1} of {images.length}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close gallery"
              onClick={closeLightbox}
              style={{
                border: "1px solid var(--surface-raised)",
                background: "var(--surface)",
                color: "var(--text-primary)",
                borderRadius: 8,
                padding: "6px 10px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>

          <div style={{ position: "relative", minHeight: 0 }}>
            <Image
              src={images[activeIndex]!}
              alt={`${title} fullscreen ${activeIndex + 1}`}
              fill
              style={{ objectFit: "contain" }}
              priority
            />
          </div>

          {images.length > 1 ? (
            <div style={{ display: "flex", justifyContent: "center", gap: "var(--space-sm)" }}>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={showPrevious}
                style={{
                  border: "none",
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  borderRadius: 8,
                  padding: "8px 14px",
                  cursor: "pointer",
                }}
              >
                ← Previous
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={showNext}
                style={{
                  border: "none",
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  borderRadius: 8,
                  padding: "8px 14px",
                  cursor: "pointer",
                }}
              >
                Next →
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
