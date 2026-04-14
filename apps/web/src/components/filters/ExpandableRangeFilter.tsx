"use client";

import { useEffect, useRef } from "react";

type RangeOption = {
  label: string;
  value: string;
};

type ExpandableRangeFilterProps = {
  label: string;
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  options: RangeOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        borderRadius: 999,
        border: selected ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
        background: selected ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))" : "var(--surface)",
        color: "var(--text-primary)",
        padding: "4px 8px",
        fontSize: "var(--text-xs)",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

export function ExpandableRangeFilter({
  label,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  options,
  open,
  onOpenChange,
}: ExpandableRangeFilterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const topOptionValue = options[options.length - 1]?.value ?? "";

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [open, onOpenChange]);

  const minLabel = options.find((option) => option.value === minValue)?.label ?? "Any";
  const maxLabel = options.find((option) => option.value === maxValue)?.label ?? "Any";
  const normalizedMinLabel = minLabel.replace(/\+$/, "");
  const normalizedMaxLabel = maxLabel.replace(/\+$/, "");

  function getSummaryLabel(): string {
    if (!minValue && !maxValue) return "Any";

    if (minValue && (!maxValue || maxValue === topOptionValue)) {
      return `${normalizedMinLabel}+`;
    }

    if (!minValue && maxValue) {
      if (maxValue === topOptionValue) return "Any";
      return `Up to ${normalizedMaxLabel}`;
    }

    return `${normalizedMinLabel}-${normalizedMaxLabel}`;
  }

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        style={{
          cursor: "pointer",
          width: "100%",
          borderRadius: 8,
          border: "1px solid var(--surface-raised)",
          background: "var(--surface-raised)",
          padding: "7px 8px",
          display: "grid",
          gap: 1,
          textAlign: "left",
        }}
      >
        <span style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)", userSelect: "none" }}>
          {label}
        </span>
        <span
          style={{
            color: "var(--text-primary)",
            fontSize: "var(--text-xs)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {getSummaryLabel()}
        </span>
      </button>

      {open ? (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            marginTop: "var(--space-xs)",
            minWidth: 320,
            borderRadius: 12,
            border: "1px solid var(--surface-raised)",
            background: "var(--surface)",
            padding: "var(--space-sm)",
            display: "grid",
            gap: "var(--space-sm)",
          }}
        >
          <div style={{ display: "grid", gap: "var(--space-sm)", gridTemplateColumns: "1fr 1fr", alignItems: "start" }}>
            <div style={{ display: "grid", gap: "var(--space-xs)" }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)", userSelect: "none" }}>Min</p>
              <div style={{ display: "flex", gap: "var(--space-xs)", flexWrap: "wrap" }}>
                <Chip selected={minValue === ""} onClick={() => onMinChange("")}>
                  Any
                </Chip>
                {options.map((option) => (
                  <Chip
                    key={`min-${label}-${option.value}`}
                    selected={minValue === option.value}
                    onClick={() => onMinChange(option.value)}
                  >
                    {option.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gap: "var(--space-xs)" }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)", userSelect: "none" }}>Max</p>
              <div style={{ display: "flex", gap: "var(--space-xs)", flexWrap: "wrap" }}>
                <Chip selected={maxValue === ""} onClick={() => onMaxChange("")}>
                  Any
                </Chip>
                {options.map((option) => (
                  <Chip
                    key={`max-${label}-${option.value}`}
                    selected={maxValue === option.value}
                    onClick={() => onMaxChange(option.value)}
                  >
                    {option.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
