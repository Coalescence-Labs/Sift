"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

type CompareTrayProps = {
  ids: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
};

export function CompareTray({ ids, onRemove, onClear }: CompareTrayProps) {
  if (ids.length === 0) return null;

  const compareHref = `/compare?ids=${encodeURIComponent(ids.join(","))}`;

  return (
    <div
      role="region"
      aria-label="Compare shortlist"
      data-testid="compare-tray"
      style={{
        position: "fixed",
        left: "var(--space-md)",
        right: "var(--space-md)",
        bottom: "var(--space-md)",
        zIndex: 50,
        background: "color-mix(in srgb, var(--surface) 95%, transparent)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 14,
        padding: "var(--space-sm) var(--space-md)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "var(--space-sm)",
        flexWrap: "wrap",
        boxShadow: "var(--shadow-card-hover)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
          Compare ({ids.length}/4)
        </span>
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            aria-label={`Remove ${id} from compare`}
            onClick={() => onRemove(id)}
            style={{
              border: "1px solid var(--surface-raised)",
              background: "var(--base)",
              color: "var(--text-primary)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "var(--text-xs)",
              cursor: "pointer",
            }}
          >
            {id.slice(0, 8)}… ×
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: "var(--space-sm)" }}>
        <Button type="button" variant="ghost" onClick={onClear}>
          Clear
        </Button>
        <Link href={compareHref} style={{ textDecoration: "none" }}>
          <Button type="button" variant="primary" disabled={ids.length < 2}>
            Compare now
          </Button>
        </Link>
      </div>
    </div>
  );
}
