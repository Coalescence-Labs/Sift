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
  originDraftQuery: string;
  onOriginDraftQueryChange: (value: string) => void;
  onApplyOrigin: () => void;
  originErrorMessage?: string | null;
};

export function BrowseSortControls({
  sort,
  onSortChange,
  originDraftQuery,
  onOriginDraftQueryChange,
  onApplyOrigin,
  originErrorMessage,
}: BrowseSortControlsProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedLabel = BROWSE_SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Recommended";
  const selectedIndex = Math.max(
    0,
    BROWSE_SORT_OPTIONS.findIndex((option) => option.value === sort),
  );

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync listbox focus to current sort on open
    setActiveIndex(selectedIndex);
    optionRefs.current[selectedIndex]?.focus();
  }, [open, selectedIndex]);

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

  function selectOption(index: number): void {
    const option = BROWSE_SORT_OPTIONS[index];
    if (!option) return;
    onSortChange(option.value);
    setOpen(false);
  }

  function handleListboxKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (!open) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = Math.min(BROWSE_SORT_OPTIONS.length - 1, activeIndex + 1);
      setActiveIndex(next);
      optionRefs.current[next]?.focus();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.max(0, activeIndex - 1);
      setActiveIndex(next);
      optionRefs.current[next]?.focus();
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
      optionRefs.current[0]?.focus();
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      const last = BROWSE_SORT_OPTIONS.length - 1;
      setActiveIndex(last);
      optionRefs.current[last]?.focus();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(activeIndex);
    }
  }

  return (
    <div
      ref={rootRef}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 4,
      }}
    >
      {sort === "distance" ? (
        <div
          style={{
            alignSelf: "flex-end",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 2,
            maxWidth: "min(92vw, 320px)",
            marginBottom: 2,
          }}
        >
          <span
            style={{
              color: "var(--text-secondary)",
              ...compactText,
              userSelect: "none",
              width: "100%",
              textAlign: "right",
            }}
          >
            Near
          </span>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 3,
            }}
          >
            <input
              aria-label="Distance origin location"
              placeholder="Address, zip, cross street, or neighborhood"
              value={originDraftQuery}
              onChange={(event) => onOriginDraftQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onApplyOrigin();
              }}
              style={{
                width: 210,
                maxWidth: "100%",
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
              aria-label="Sort listings by distance from location"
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
              Sort
            </button>
          </div>
          {originErrorMessage ? (
            <span style={{ color: "var(--accent-alert)", ...compactText, maxWidth: 210, textAlign: "right" }}>
              {originErrorMessage}
            </span>
          ) : null}
        </div>
      ) : null}

      <div style={{ position: "relative" }}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={`Sort by: ${selectedLabel}`}
          style={{
            cursor: "pointer",
            borderRadius: 6,
            border: "1px solid var(--surface-raised)",
            background: "var(--surface-raised)",
            padding: "3px 8px",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            textAlign: "left",
            color: "var(--text-primary)",
            ...compactText,
            userSelect: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              maxWidth: 160,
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
            aria-activedescendant={`sort-option-${BROWSE_SORT_OPTIONS[activeIndex]?.value}`}
            tabIndex={-1}
            onKeyDown={handleListboxKeyDown}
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
            {BROWSE_SORT_OPTIONS.map((option, index) => {
              const selected = sort === option.value;
              return (
                <button
                  key={option.value}
                  id={`sort-option-${option.value}`}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  tabIndex={index === activeIndex ? 0 : -1}
                  onClick={() => selectOption(index)}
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
    </div>
  );
}
