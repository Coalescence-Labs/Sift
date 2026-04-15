import { listingSchema, type Listing } from "@sift/core";

export interface RejectedListingRecord {
  index: number;
  reason: string;
  raw: unknown;
}

export interface DuplicateListingRecord {
  index: number;
  id: string;
  url: string;
}

export interface ListingIngestionResult {
  accepted: Listing[];
  rejected: RejectedListingRecord[];
  duplicates: DuplicateListingRecord[];
  stats: {
    received: number;
    accepted: number;
    rejected: number;
    duplicates: number;
  };
}

export interface ListingIngestionOptions {
  defaultSource: string;
  ingestedAt?: Date;
}

interface RawListingCandidate {
  id?: unknown;
  source?: unknown;
  title?: unknown;
  neighborhood?: unknown;
  address?: unknown;
  price?: unknown;
  bedrooms?: unknown;
  bathrooms?: unknown;
  sqft?: unknown;
  flooringType?: unknown;
  lightingLevel?: unknown;
  laundryOption?: unknown;
  imageUrls?: unknown;
  listedAt?: unknown;
  url?: unknown;
  score?: unknown;
}

const LIGHTING_LEVELS = new Set(["low", "medium", "high"]);
const LAUNDRY_OPTIONS = new Set(["in_unit", "on_site", "none"]);

function normalizeString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;

  if (typeof value === "string") {
    const normalized = value.replace(/[,$]/g, "").trim();
    if (normalized.length === 0) return undefined;
    const parsed = Number(normalized);
    if (Number.isFinite(parsed)) return parsed;
  }

  return undefined;
}

function normalizeImageUrls(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => normalizeString(item))
    .filter((item): item is string => item !== undefined);
}

function normalizeLightingLevel(value: unknown): "low" | "medium" | "high" | undefined {
  const normalized = normalizeString(value)?.toLowerCase();
  if (!normalized || !LIGHTING_LEVELS.has(normalized)) return undefined;
  return normalized as "low" | "medium" | "high";
}

function normalizeLaundryOption(value: unknown): "in_unit" | "on_site" | "none" | undefined {
  const normalized = normalizeString(value)?.toLowerCase();
  if (!normalized || !LAUNDRY_OPTIONS.has(normalized)) return undefined;
  return normalized as "in_unit" | "on_site" | "none";
}

function normalizeUrl(value: unknown): string | undefined {
  const normalized = normalizeString(value);
  if (!normalized) return undefined;

  try {
    return new URL(normalized).toString();
  } catch {
    return undefined;
  }
}

function buildCanonicalId(url: string, fallback: string, source: string): string {
  const sanitized = fallback.replace(/\s+/g, "-").toLowerCase();
  if (sanitized.length > 0) return `${source}-${sanitized}`;

  const urlId = url
    .replace(/^https?:\/\//, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `${source}-${urlId || "listing"}`;
}

function normalizeCandidate(
  raw: unknown,
  index: number,
  options: ListingIngestionOptions,
): Listing | null {
  if (!raw || typeof raw !== "object") return null;

  const source = normalizeString((raw as RawListingCandidate).source) ?? options.defaultSource;
  const title = normalizeString((raw as RawListingCandidate).title);
  const neighborhood = normalizeString((raw as RawListingCandidate).neighborhood);
  const url = normalizeUrl((raw as RawListingCandidate).url);
  const price = normalizeNumber((raw as RawListingCandidate).price);
  const bedrooms = normalizeNumber((raw as RawListingCandidate).bedrooms);
  const bathrooms = normalizeNumber((raw as RawListingCandidate).bathrooms);
  const listedAt =
    normalizeString((raw as RawListingCandidate).listedAt) ??
    (options.ingestedAt ?? new Date()).toISOString();
  const id =
    normalizeString((raw as RawListingCandidate).id) ??
    (url ? buildCanonicalId(url, String(index), source) : undefined);

  if (!title || !neighborhood || !url || id === undefined) return null;
  if (price === undefined || bedrooms === undefined || bathrooms === undefined) return null;

  const candidate: Listing = {
    id,
    source,
    title,
    neighborhood,
    address: normalizeString((raw as RawListingCandidate).address),
    price: Math.round(price),
    bedrooms,
    bathrooms,
    sqft: normalizeNumber((raw as RawListingCandidate).sqft),
    flooringType: normalizeString((raw as RawListingCandidate).flooringType),
    lightingLevel: normalizeLightingLevel((raw as RawListingCandidate).lightingLevel),
    laundryOption: normalizeLaundryOption((raw as RawListingCandidate).laundryOption),
    imageUrls: normalizeImageUrls((raw as RawListingCandidate).imageUrls),
    listedAt,
    url,
    score: normalizeNumber((raw as RawListingCandidate).score) ?? 0.5,
  };

  const parsed = listingSchema.safeParse(candidate);
  if (!parsed.success) return null;
  return parsed.data;
}

export function processIncomingListings(
  rawListings: unknown[],
  options: ListingIngestionOptions,
): ListingIngestionResult {
  const accepted: Listing[] = [];
  const rejected: RejectedListingRecord[] = [];
  const duplicates: DuplicateListingRecord[] = [];

  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();

  rawListings.forEach((raw, index) => {
    const normalized = normalizeCandidate(raw, index, options);

    if (!normalized) {
      rejected.push({ index, reason: "invalid_or_incomplete_listing_payload", raw });
      return;
    }

    if (seenIds.has(normalized.id) || seenUrls.has(normalized.url)) {
      duplicates.push({ index, id: normalized.id, url: normalized.url });
      return;
    }

    seenIds.add(normalized.id);
    seenUrls.add(normalized.url);
    accepted.push(normalized);
  });

  return {
    accepted,
    rejected,
    duplicates,
    stats: {
      received: rawListings.length,
      accepted: accepted.length,
      rejected: rejected.length,
      duplicates: duplicates.length,
    },
  };
}
