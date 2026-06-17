import {
  DbListingsRepository,
  FavoritesRepository,
  PostgresMastraStore,
  SavedSearchesRepository,
  ensureDb,
} from "@sift/db";
import { createListingsProvider, sfMockListings } from "@sift/data";
import type { Listing } from "@sift/core";

const PLACEHOLDER_IMAGES = [
  "/placeholders/mission-loft.svg",
  "/placeholders/noe-valley-flat.svg",
  "/placeholders/soma-studio.svg",
  "/placeholders/interior-detail.svg",
  "/placeholders/listing-fallback.svg",
];

function listingsWithPlaceholders(): Listing[] {
  return sfMockListings.map((listing, index) => ({
    ...listing,
    imageUrls:
      listing.imageUrls.length > 0
        ? listing.imageUrls
        : [PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]!],
  }));
}

let listingsRepo: DbListingsRepository | null = null;
let memoryStore: PostgresMastraStore | null = null;
let favoritesRepo: FavoritesRepository | null = null;
let savedSearchesRepo: SavedSearchesRepository | null = null;
let ready: Promise<void> | null = null;
let dbAvailable = false;
const fallbackListings: Listing[] = listingsWithPlaceholders();

async function seedIfEmpty(): Promise<void> {
  const repo = getListingsRepo();
  const count = await repo.count();
  if (count > 0) return;
  await repo.upsertMany(fallbackListings);
}

export async function initDb(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      try {
        await ensureDb();
        await seedIfEmpty();
        dbAvailable = true;
      } catch {
        dbAvailable = false;
      }
    })();
  }
  return ready;
}

export function isDbAvailable(): boolean {
  return dbAvailable;
}

export function getFallbackListings(): Listing[] {
  return fallbackListings;
}

export async function getListingsFromProvider(): Promise<Listing[]> {
  const provider = createListingsProvider();
  return provider.getListingsForApi({}, { requestId: crypto.randomUUID(), nowIso: new Date().toISOString() });
}

export function getListingsRepo(): DbListingsRepository {
  if (!listingsRepo) listingsRepo = new DbListingsRepository();
  return listingsRepo;
}

export function getMemoryStore(): PostgresMastraStore {
  if (!memoryStore) memoryStore = new PostgresMastraStore();
  return memoryStore;
}

export function getFavoritesRepo(): FavoritesRepository {
  if (!favoritesRepo) favoritesRepo = new FavoritesRepository();
  return favoritesRepo;
}

export function getSavedSearchesRepo(): SavedSearchesRepository {
  if (!savedSearchesRepo) savedSearchesRepo = new SavedSearchesRepository();
  return savedSearchesRepo;
}
