"use client";

import { validateLocationQueryInput } from "@sift/core";
import type { Listing } from "@sift/core";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { commuteEstimateForOrigin, computeCommuteEstimates } from "@/lib/commuteContext";

type ListingCommuteSectionProps = {
  listing: Listing;
};

export function ListingCommuteSection({ listing }: ListingCommuteSectionProps) {
  const [customQuery, setCustomQuery] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [geocodingAvailable, setGeocodingAvailable] = useState(true);
  const presetEstimates = useMemo(() => computeCommuteEstimates(listing), [listing]);
  const [customEstimate, setCustomEstimate] = useState<ReturnType<typeof commuteEstimateForOrigin> | null>(null);

  useEffect(() => {
    async function probeGeocode() {
      const res = await fetch("/api/geocode?q=San%20Francisco");
      if (res.status === 404) {
        const body = (await res.json()) as { geocodingAvailable?: boolean };
        setGeocodingAvailable(body.geocodingAvailable ?? false);
      }
    }
    void probeGeocode();
  }, []);

  async function applyCustomDestination() {
    const validation = validateLocationQueryInput(customQuery);
    if (!validation.ok) {
      setCustomError(validation.error);
      return;
    }
    setCustomError(null);

    const res = await fetch(`/api/geocode?q=${encodeURIComponent(validation.normalized)}`);
    if (!res.ok) {
      setCustomEstimate(null);
      setCustomError("Could not geocode that destination. Try a neighborhood or address.");
      return;
    }

    const data = (await res.json()) as { coordinates: { latitude: number; longitude: number } };
    setCustomLabel(validation.normalized);
    setCustomEstimate(commuteEstimateForOrigin(listing, data.coordinates, validation.normalized));
  }

  const hasCoordinates = listing.latitude !== undefined && listing.longitude !== undefined;

  return (
    <section
      aria-label="Commute and points of interest"
      data-testid="listing-commute-section"
      style={{
        display: "grid",
        gap: "var(--space-sm)",
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 14,
        padding: "var(--space-md)",
      }}
    >
      <h2 style={{ fontSize: "var(--text-base)", fontWeight: 600, margin: 0 }}>Commute & nearby context</h2>
      {!hasCoordinates ? (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
          Location coordinates are unavailable for this listing, so commute estimates cannot be calculated.
        </p>
      ) : (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>
          Straight-line distance estimates at typical urban speeds — not live traffic.
        </p>
      )}

      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--space-xs)" }}>
        {presetEstimates.map((estimate) => (
          <li
            key={estimate.poi.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "var(--space-sm)",
              fontSize: "var(--text-sm)",
              padding: "6px 0",
              borderBottom: "1px solid var(--surface-raised)",
            }}
          >
            <span>{estimate.poi.label}</span>
            <span style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
              {estimate.distanceMiles !== null && estimate.estimatedMinutes !== null
                ? `${estimate.distanceMiles} mi · ~${estimate.estimatedMinutes} min`
                : "—"}
            </span>
          </li>
        ))}
        {customEstimate ? (
          <li
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "var(--space-sm)",
              fontSize: "var(--text-sm)",
              padding: "6px 0",
            }}
          >
            <span>{customLabel}</span>
            <span style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
              {customEstimate.distanceMiles !== null && customEstimate.estimatedMinutes !== null
                ? `${customEstimate.distanceMiles} mi · ~${customEstimate.estimatedMinutes} min`
                : "—"}
            </span>
          </li>
        ) : null}
      </ul>

      {geocodingAvailable ? (
        <div style={{ display: "grid", gap: "var(--space-xs)" }}>
          <label htmlFor="commute-destination" style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}>
            Add a custom destination
          </label>
          <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
            <Input
              id="commute-destination"
              value={customQuery}
              onChange={(event) => {
                setCustomQuery(event.target.value);
                if (customError) setCustomError(null);
              }}
              placeholder="e.g. 1 Market St or UCSF"
              aria-invalid={customError ? true : undefined}
            />
            <Button type="button" variant="secondary" onClick={() => void applyCustomDestination()}>
              Estimate
            </Button>
          </div>
          {customError ? (
            <p role="alert" style={{ margin: 0, color: "var(--accent-alert)", fontSize: "var(--text-sm)" }}>
              {customError}
            </p>
          ) : null}
        </div>
      ) : (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "var(--text-xs)" }}>
          Custom destination geocoding is unavailable without a Google Maps API key.
        </p>
      )}
    </section>
  );
}
