import type { Listing } from "@sift/core";

export interface SourceAdapter {
  id: string;
  isOfficial: boolean;
  fetchListings(): Promise<Listing[]>;
}
