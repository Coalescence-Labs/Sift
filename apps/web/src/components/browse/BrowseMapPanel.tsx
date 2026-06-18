"use client";

import type { Listing } from "@sift/core";
import { BrowseGoogleMapPanel } from "./BrowseGoogleMapPanel";
import { MockMapPanel } from "./MockMapPanel";

type BrowseMapPanelProps = {
  listings: Listing[];
  highlightedListingId: string | null;
  onSelectListing: (listingId: string) => void;
};

const hasGoogleMapsKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);

export function BrowseMapPanel(props: BrowseMapPanelProps) {
  if (hasGoogleMapsKey) {
    return <BrowseGoogleMapPanel {...props} />;
  }
  return <MockMapPanel {...props} />;
}
