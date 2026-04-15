"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Listing } from "@sift/core";

type BrowseMapPanelProps = {
  listings: Listing[];
  highlightedListingId: string | null;
  onSelectListing: (listingId: string) => void;
};

type MappedListing = Listing & { latitude: number; longitude: number };

type LatLng = { lat: number; lng: number };

type GoogleMap = {
  setCenter: (latLng: LatLng) => void;
  setZoom: (zoom: number) => void;
  fitBounds: (bounds: GoogleLatLngBounds, padding?: number) => void;
  panTo: (latLng: LatLng) => void;
};

type GoogleMarker = {
  setMap: (map: GoogleMap | null) => void;
  addListener: (eventName: "click", handler: () => void) => void;
};

type GoogleLatLngBounds = {
  extend: (latLng: LatLng) => void;
};

type GoogleMapsNamespace = {
  Map: new (
    element: HTMLElement,
    options: {
      center: LatLng;
      zoom: number;
      disableDefaultUI: boolean;
      mapTypeControl: boolean;
      streetViewControl: boolean;
      fullscreenControl: boolean;
      clickableIcons: boolean;
    },
  ) => GoogleMap;
  Marker: new (options: {
    map: GoogleMap;
    position: LatLng;
    title: string;
    label: {
      text: string;
      color: string;
      fontSize: string;
      fontWeight: string;
    };
    icon: {
      path: string | number;
      fillColor: string;
      fillOpacity: number;
      strokeColor: string;
      strokeWeight: number;
      scale: number;
    };
    zIndex: number;
  }) => GoogleMarker;
  LatLngBounds: new () => GoogleLatLngBounds;
  SymbolPath: {
    CIRCLE: string | number;
  };
};

type GoogleMapsState = {
  maps: GoogleMapsNamespace;
};

let googleMapsLoadPromise: Promise<GoogleMapsState> | null = null;

function getMarkerLabel(price: number): string {
  return `$${Math.round(price / 100) / 10}k`;
}

function listingsWithCoordinates(listings: Listing[]): MappedListing[] {
  return listings.filter((listing): listing is MappedListing => {
    return Number.isFinite(listing.latitude) && Number.isFinite(listing.longitude);
  });
}

function loadGoogleMaps(): Promise<GoogleMapsState> {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) {
    return Promise.reject(new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"));
  }

  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in a browser context"));
  }

  const existingGoogle = (window as Window & { google?: { maps?: GoogleMapsNamespace } }).google;
  if (existingGoogle?.maps) {
    return Promise.resolve({ maps: existingGoogle.maps });
  }

  if (googleMapsLoadPromise) return googleMapsLoadPromise;

  googleMapsLoadPromise = new Promise<GoogleMapsState>((resolve, reject) => {
    const scriptId = "google-maps-sdk";
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;

    const finishLoad = () => {
      const loadedGoogle = (window as Window & { google?: { maps?: GoogleMapsNamespace } }).google;
      if (loadedGoogle?.maps) resolve({ maps: loadedGoogle.maps });
      else reject(new Error("Google Maps script loaded without maps API"));
    };

    if (existingScript) {
      if (existingScript.dataset.loaded === "true") {
        finishLoad();
        return;
      }
      existingScript.addEventListener("load", finishLoad, { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly`;
    script.onload = () => {
      script.dataset.loaded = "true";
      finishLoad();
    };
    script.onerror = () => reject(new Error("Failed to load Google Maps script"));
    document.head.appendChild(script);
  });

  return googleMapsLoadPromise;
}

function markerStyle(active: boolean): { fillColor: string; strokeColor: string } {
  return active
    ? { fillColor: "#5b8cff", strokeColor: "#dce7ff" }
    : { fillColor: "#1f2937", strokeColor: "#d1d5db" };
}

export function BrowseMapPanel({ listings, highlightedListingId, onSelectListing }: BrowseMapPanelProps) {
  const mapRootRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GoogleMap | null>(null);
  const markersRef = useRef<Map<string, GoogleMarker>>(new Map());
  const mapsApiRef = useRef<GoogleMapsNamespace | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  const mappedListings = useMemo(() => listingsWithCoordinates(listings), [listings]);

  useEffect(() => {
    let cancelled = false;

    async function ensureMap() {
      if (!mapRootRef.current || mapRef.current) return;

      try {
        const { maps } = await loadGoogleMaps();
        if (cancelled || !mapRootRef.current) return;

        mapsApiRef.current = maps;
        mapRef.current = new maps.Map(mapRootRef.current, {
          center: { lat: 37.7749, lng: -122.4194 },
          zoom: 12,
          disableDefaultUI: false,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
        });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : "Unable to load map";
        setMapError(message);
      }
    }

    void ensureMap();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const maps = mapsApiRef.current;
    if (!map || !maps) return;

    for (const marker of markersRef.current.values()) {
      marker.setMap(null);
    }
    markersRef.current.clear();

    if (mappedListings.length === 0) return;

    const bounds = new maps.LatLngBounds();

    for (const listing of mappedListings) {
      const active = listing.id === highlightedListingId;
      const style = markerStyle(active);
      const marker = new maps.Marker({
        map,
        position: { lat: listing.latitude, lng: listing.longitude },
        title: listing.title,
        label: {
          text: getMarkerLabel(listing.price),
          color: "#ffffff",
          fontSize: "11px",
          fontWeight: "700",
        },
        icon: {
          path: maps.SymbolPath.CIRCLE,
          fillColor: style.fillColor,
          fillOpacity: 1,
          strokeColor: style.strokeColor,
          strokeWeight: active ? 2 : 1,
          scale: active ? 20 : 17,
        },
        zIndex: active ? 20 : 10,
      });
      marker.addListener("click", () => onSelectListing(listing.id));
      markersRef.current.set(listing.id, marker);
      bounds.extend({ lat: listing.latitude, lng: listing.longitude });
    }

    if (mappedListings.length === 1) {
      const only = mappedListings[0];
      map.setCenter({ lat: only.latitude, lng: only.longitude });
      map.setZoom(14);
      return;
    }

    map.fitBounds(bounds, 48);
  }, [mappedListings, highlightedListingId, onSelectListing]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !highlightedListingId) return;
    const selected = mappedListings.find((listing) => listing.id === highlightedListingId);
    if (!selected) return;
    map.panTo({ lat: selected.latitude, lng: selected.longitude });
  }, [highlightedListingId, mappedListings]);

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
      {mapError ? (
        <div
          style={{
            minHeight: "calc(100vh - 160px)",
            display: "grid",
            placeItems: "center",
            color: "var(--text-secondary)",
            padding: "var(--space-md)",
            textAlign: "center",
          }}
        >
          <div style={{ display: "grid", gap: "var(--space-xs)" }}>
            <strong style={{ color: "var(--text-primary)" }}>Map unavailable</strong>
            <span>Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to enable the map.</span>
            <span style={{ fontSize: "var(--text-xs)" }}>{mapError}</span>
          </div>
        </div>
      ) : (
        <div ref={mapRootRef} style={{ width: "100%", minHeight: "calc(100vh - 160px)" }} />
      )}
    </section>
  );
}
