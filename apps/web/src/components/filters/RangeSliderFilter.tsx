"use client";

import { useEffect, useMemo, useRef } from "react";

type RangeSliderFilterProps = {
  label: string;
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  minBound: number;
  maxBound: number;
  step: number;
  formatValue: (value: number) => string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function RangeSliderFilter({
  label,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  minBound,
  maxBound,
  step,
  formatValue,
  open,
  onOpenChange,
}: RangeSliderFilterProps) {
  const containerRef = useRef<HTMLDivElement>(null);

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

  const currentMin = minValue ? Number(minValue) : minBound;
  const currentMax = maxValue ? Number(maxValue) : maxBound;

  const safeMin = clamp(Number.isFinite(currentMin) ? currentMin : minBound, minBound, maxBound);
  const safeMax = clamp(Number.isFinite(currentMax) ? currentMax : maxBound, minBound, maxBound);
  const normalizedMin = Math.min(safeMin, safeMax);
  const normalizedMax = Math.max(safeMin, safeMax);

  const [leftPercent, rightPercent] = useMemo(() => {
    const span = maxBound - minBound || 1;
    const left = ((normalizedMin - minBound) / span) * 100;
    const right = ((normalizedMax - minBound) / span) * 100;
    return [left, right];
  }, [maxBound, minBound, normalizedMax, normalizedMin]);

  function toStateValue(value: number, bound: number): string {
    return value === bound ? "" : String(value);
  }

  function summary(): string {
    const isDefaultRange = !minValue && !maxValue;
    if (isDefaultRange) return "Any";
    if (minValue && !maxValue) return `${formatValue(normalizedMin)}+`;
    if (!minValue && maxValue) return `Up to ${formatValue(normalizedMax)}`;
    if (normalizedMin === minBound && normalizedMax === maxBound) return "Any";
    return `${formatValue(normalizedMin)}-${formatValue(normalizedMax)}`;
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
          {summary()}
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
          <div style={{ position: "relative", height: 26 }}>
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: 4,
                transform: "translateY(-50%)",
                background: "var(--surface-raised)",
                borderRadius: 999,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: `${leftPercent}%`,
                width: `${Math.max(0, rightPercent - leftPercent)}%`,
                height: 4,
                transform: "translateY(-50%)",
                background: "var(--accent-primary)",
                borderRadius: 999,
              }}
            />
            <input
              type="range"
              min={minBound}
              max={maxBound}
              step={step}
              value={normalizedMin}
              onChange={(event) => {
                const nextMin = clamp(Number(event.target.value), minBound, normalizedMax);
                onMinChange(toStateValue(nextMin, minBound));
              }}
              style={{ position: "absolute", inset: 0, width: "100%", background: "transparent" }}
            />
            <input
              type="range"
              min={minBound}
              max={maxBound}
              step={step}
              value={normalizedMax}
              onChange={(event) => {
                const nextMax = clamp(Number(event.target.value), normalizedMin, maxBound);
                onMaxChange(toStateValue(nextMax, maxBound));
              }}
              style={{ position: "absolute", inset: 0, width: "100%", background: "transparent" }}
            />
          </div>

          <div style={{ display: "grid", gap: "var(--space-xs)", gridTemplateColumns: "1fr 1fr" }}>
            <label style={{ display: "grid", gap: 4 }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)", userSelect: "none" }}>
                Min
              </span>
              <input
                type="number"
                value={normalizedMin}
                min={minBound}
                max={normalizedMax}
                step={step}
                onChange={(event) => {
                  const next = clamp(Number(event.target.value), minBound, normalizedMax);
                  onMinChange(toStateValue(next, minBound));
                }}
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--surface-raised)",
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  padding: "6px 8px",
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 4 }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)", userSelect: "none" }}>
                Max
              </span>
              <input
                type="number"
                value={normalizedMax}
                min={normalizedMin}
                max={maxBound}
                step={step}
                onChange={(event) => {
                  const next = clamp(Number(event.target.value), normalizedMin, maxBound);
                  onMaxChange(toStateValue(next, maxBound));
                }}
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--surface-raised)",
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  padding: "6px 8px",
                }}
              />
            </label>
          </div>
        </div>
      ) : null}
    </div>
  );
}
