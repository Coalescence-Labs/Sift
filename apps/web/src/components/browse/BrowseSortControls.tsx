"use client";

import { useEffect, useRef, useState } from "react";

export const BROWSE_SORT_OPTIONS = [
  { label: "Recommended", value: "recommended" },
  { label: "Newest listed", value: "listed_newest" },
  { label: "Oldest listed", value: "listed_oldest" },
  { label: "Price: low → high", value: "price_asc" },
  { label: "Price: high → low", value: "price_desc" },
  { label: "Size: largest first", value: "sqft_desc" },
  { label: "Size: smallest first", value: "sqft_asc" },
  { label: "Bedrooms: most first", value: "bedrooms_desc" },
  { label: "Bedrooms: fewest first", value: "bedrooms_asc" },
  { label: "Distance (nearest)", value: "distance" },
] as const;

const compactText = {
  fontSize: 10,
  lineHeight: 1.15,
} as const;

type BrowseSortControlsProps = {
  sort: string;
  onSortChange: (value: string) => void;
  originDraftLat: string;
  originDraftLng: string;
  onOriginDraftLatChange: (value: string) => void;
  onOriginDraftLngChange: (value: string) => void;
  onApplyOrigin: () => void;
};

export function BrowseSortControls({
  sort,
  onSortChange,
  originDraftLat,
  originDraftLng,
  onOriginDraftLatChange,
  onOriginDraftLngChange,
  onApplyOrigin,
}: BrowseSortControlsProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedLabel = BROWSE_SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Recommended";

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 3,
      }}
    >
      <div style={{ position: "relative" }}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="listbox"
          style={{
            cursor: "pointer",
            borderRadius: 6,
            border: "1px solid var(--surface-raised)",
            background: "var(--surface-raised)",
            padding: "3px 8px",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            textAlign: "left",
            color: "var(--text-primary)",
            ...compactText,
            userSelect: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "var(--text-secondary)" }}>Sort</span>
          <span
            style={{
              maxWidth: 140,
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {selectedLabel}
          </span>
          <span style={{ color: "var(--text-secondary)", fontSize: 8, lineHeight: 1 }} aria-hidden>
            ▾
          </span>
        </button>

        {open ? (
          <div
            role="listbox"
            aria-label="Sort results"
            style={{
              position: "absolute",
              right: 0,
              bottom: "calc(100% + 4px)",
              zIndex: 50,
              minWidth: 200,
              maxWidth: "min(92vw, 280px)",
              maxHeight: "min(50vh, 220px)",
              overflowY: "auto",
              borderRadius: 10,
              border: "1px solid var(--surface-raised)",
              background: "var(--surface)",
              padding: 6,
              display: "flex",
              flexDirection: "column",
              gap: 3,
              boxShadow: "0 -4px 20px color-mix(in srgb, var(--base) 40%, transparent)",
            }}
          >
            {BROWSE_SORT_OPTIONS.map((option) => {
              const selected = sort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSortChange(option.value);
                    setOpen(false);
                  }}
                  style={{
                    borderRadius: 6,
                    border: selected ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
                    background: selected
                      ? "color-mix(in srgb, var(--accent-primary) 14%, var(--surface))"
                      : "var(--surface)",
                    color: "var(--text-primary)",
                    padding: "2px 6px",
                    cursor: "pointer",
                    textAlign: "left",
                    ...compactText,
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {sort === "distance" ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 3,
            maxWidth: 280,
          }}
        >
          <span style={{ color: "var(--text-secondary)", ...compactText, userSelect: "none" }}>Near</span>
          <input
            aria-label="Origin latitude"
            value={originDraftLat}
            onChange={(event) => onOriginDraftLatChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onApplyOrigin();
            }}
            style={{
              width: 72,
              borderRadius: 4,
              border: "1px solid var(--surface-raised)",
              background: "var(--surface)",
              color: "var(--text-primary)",
              padding: "2px 4px",
              ...compactText,
            }}
          />
          <input
            aria-label="Origin longitude"
            value={originDraftLng}
            onChange={(event) => onOriginDraftLngChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onApplyOrigin();
            }}
            style={{
              width: 78,
              borderRadius: 4,
              border: "1px solid var(--surface-raised)",
              background: "var(--surface)",
              color: "var(--text-primary)",
              padding: "2px 4px",
              ...compactText,
            }}
          />
          <button
            type="button"
            onClick={onApplyOrigin}
            style={{
              borderRadius: 4,
              border: "1px solid var(--surface-raised)",
              background: "var(--surface-raised)",
              color: "var(--text-primary)",
              padding: "2px 6px",
              cursor: "pointer",
              ...compactText,
            }}
          >
            Apply
          </button>
        </div>
      ) : null}
    </div>
  );
}
