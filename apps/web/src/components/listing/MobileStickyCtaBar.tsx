"use client";

import { Button } from "@/components/ui/Button";

type MobileStickyCtaBarProps = {
  favorited: boolean;
  inCompare: boolean;
  compareDisabled?: boolean;
  sourceUrl: string;
  sourceLabel: string;
  onToggleFavorite: () => void;
  onToggleCompare: () => void;
};

export function MobileStickyCtaBar({
  favorited,
  inCompare,
  compareDisabled = false,
  sourceUrl,
  sourceLabel,
  onToggleFavorite,
  onToggleCompare,
}: MobileStickyCtaBarProps) {
  return (
    <div
      className="listing-mobile-cta"
      data-testid="mobile-sticky-cta"
      role="toolbar"
      aria-label="Listing actions"
    >
      <Button
        type="button"
        variant="secondary"
        aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        onClick={onToggleFavorite}
        style={{ fontSize: "var(--text-xs)", padding: "10px 8px" }}
      >
        {favorited ? "♥ Saved" : "♡ Save"}
      </Button>
      <Button
        type="button"
        variant={inCompare ? "primary" : "secondary"}
        aria-label={inCompare ? "Remove from compare" : "Add to compare"}
        onClick={onToggleCompare}
        disabled={compareDisabled}
        style={{ fontSize: "var(--text-xs)", padding: "10px 8px" }}
      >
        {inCompare ? "In compare" : "Compare"}
      </Button>
      <a href={sourceUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
        <Button type="button" variant="primary" style={{ width: "100%", fontSize: "var(--text-xs)", padding: "10px 8px" }}>
          {sourceLabel}
        </Button>
      </a>
    </div>
  );
}
