"use client";

import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Listing } from "@sift/core";

type MockMapPanelProps = {
  listings: Listing[];
  highlightedListingId: string | null;
  onSelectListing: (listingId: string) => void;
};

function seededPosition(seed: string): { x: number; y: number } {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  const x = 12 + (hash % 76);
  const y = 14 + ((hash >> 8) % 70);
  return { x, y };
}

export function MockMapPanel({ listings, highlightedListingId, onSelectListing }: MockMapPanelProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  const pins = useMemo(
    () =>
      listings.map((listing) => ({
        id: listing.id,
        label: `$${Math.round(listing.price / 100) / 10}k`,
        ...seededPosition(listing.id),
      })),
    [listings],
  );

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!dragRef.current) return;
    const deltaX = event.clientX - dragRef.current.x;
    const deltaY = event.clientY - dragRef.current.y;
    setOffset({
      x: Math.max(-50, Math.min(50, dragRef.current.originX + deltaX)),
      y: Math.max(-50, Math.min(50, dragRef.current.originY + deltaY)),
    });
  }

  function onPointerUp(): void {
    dragRef.current = null;
    setIsDragging(false);
  }

  return (
    <section
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--surface-raised)",
        background: "var(--surface)",
        minHeight: "calc(100vh - 160px)",
        position: "relative",
      }}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          width: "100%",
          height: "100%",
          minHeight: "calc(100vh - 160px)",
          cursor: isDragging ? "grabbing" : "grab",
          position: "relative",
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--base) 90%, white 10%) 0%, color-mix(in srgb, var(--base) 96%, white 4%) 100%)",
          overflow: "hidden",
          touchAction: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -80,
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            backgroundImage:
              "linear-gradient(0deg, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {pins.map((pin) => {
          const active = highlightedListingId === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => onSelectListing(pin.id)}
              style={{
                position: "absolute",
                left: `${pin.x}%`,
                top: `${pin.y}%`,
                transform: "translate(-50%, -50%)",
                border: active ? "1px solid var(--accent-action)" : "1px solid var(--surface-raised)",
                background: active ? "var(--accent-action)" : "var(--surface)",
                color: "var(--text-primary)",
                borderRadius: 999,
                padding: "4px 8px",
                fontSize: "var(--text-xs)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {pin.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
