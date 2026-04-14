"use client";

import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import React from "react";

type CarouselApi = UseEmblaCarouselType[1];

type CarouselContextProps = {
  viewportRef: ReturnType<typeof useEmblaCarousel>[0];
  api: CarouselApi;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
};

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);
  if (!context) {
    throw new Error("Carousel components must be used within <Carousel />");
  }
  return context;
}

export function Carousel({
  children,
  opts,
}: {
  children: React.ReactNode;
  opts?: Parameters<typeof useEmblaCarousel>[0];
}) {
  const [viewportRef, api] = useEmblaCarousel(opts);
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const onSelect = React.useCallback((emblaApi: CarouselApi) => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, []);

  React.useEffect(() => {
    if (!api) return;
    onSelect(api);
    api.on("reInit", onSelect);
    api.on("select", onSelect);

    return () => {
      api.off("reInit", onSelect);
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = React.useCallback(() => api?.scrollNext(), [api]);

  return (
    <CarouselContext.Provider
      value={{ viewportRef, api, canScrollPrev, canScrollNext, scrollPrev, scrollNext }}
    >
      <div style={{ position: "relative" }}>{children}</div>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({ children }: { children: React.ReactNode }) {
  const { viewportRef } = useCarousel();

  return (
    <div ref={viewportRef} style={{ overflow: "hidden", borderRadius: 14 }}>
      <div style={{ display: "flex" }}>{children}</div>
    </div>
  );
}

export function CarouselItem({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: "0 0 100%", minWidth: 0 }}>
      {children}
    </div>
  );
}

function NavButton({
  onClick,
  disabled,
  label,
  side,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  side: "left" | "right";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      style={{
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        [side]: "var(--space-sm)",
        width: 34,
        height: 34,
        borderRadius: 999,
        border: "1px solid var(--surface-raised)",
        background: disabled ? "var(--surface-raised)" : "var(--base)",
        color: "var(--text-primary)",
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {side === "left" ? "‹" : "›"}
    </button>
  );
}

export function CarouselPrevious() {
  const { scrollPrev, canScrollPrev } = useCarousel();
  return <NavButton onClick={scrollPrev} disabled={!canScrollPrev} label="Previous slide" side="left" />;
}

export function CarouselNext() {
  const { scrollNext, canScrollNext } = useCarousel();
  return <NavButton onClick={scrollNext} disabled={!canScrollNext} label="Next slide" side="right" />;
}
