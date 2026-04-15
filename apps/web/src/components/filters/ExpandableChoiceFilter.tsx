"use client";

import { useEffect, useRef } from "react";

type ChoiceOption = {
  label: string;
  value: string;
};

type ExpandableChoiceFilterProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ChoiceOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When false, the clear ("Any") control is hidden and the value should always match an option. */
  allowClear?: boolean;
};

export function ExpandableChoiceFilter({
  label,
  value,
  onChange,
  options,
  open,
  onOpenChange,
  allowClear = true,
}: ExpandableChoiceFilterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedLabel = options.find((option) => option.value === value)?.label ?? (allowClear ? "Any" : options[0]?.label ?? "");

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
          {selectedLabel}
        </span>
      </button>

      {open ? (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            marginTop: "var(--space-xs)",
            minWidth: 220,
            borderRadius: 12,
            border: "1px solid var(--surface-raised)",
            background: "var(--surface)",
            padding: "var(--space-sm)",
            display: "flex",
            gap: "var(--space-xs)",
            flexWrap: "wrap",
          }}
        >
          {allowClear ? (
            <button
              type="button"
              onClick={() => onChange("")}
              style={{
                borderRadius: 999,
                border: value === "" ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
                background:
                  value === "" ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))" : "var(--surface)",
                color: "var(--text-primary)",
                padding: "4px 8px",
                fontSize: "var(--text-xs)",
                cursor: "pointer",
              }}
            >
              Any
            </button>
          ) : null}
          {options.map((option) => {
            const selected = value === option.value;
            return (
              <button
                key={`${label}-${option.value}`}
                type="button"
                onClick={() => onChange(option.value)}
                style={{
                  borderRadius: 999,
                  border: selected ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
                  background: selected
                    ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))"
                    : "var(--surface)",
                  color: "var(--text-primary)",
                  padding: "4px 8px",
                  fontSize: "var(--text-xs)",
                  cursor: "pointer",
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
