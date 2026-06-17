export const COMPARE_SHORTLIST_KEY = "sift-compare-shortlist";
export const MAX_COMPARE_LISTINGS = 4;

export function readCompareShortlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_SHORTLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string").slice(0, MAX_COMPARE_LISTINGS);
  } catch {
    return [];
  }
}

export function writeCompareShortlist(ids: string[]): string[] {
  const next = ids.slice(0, MAX_COMPARE_LISTINGS);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(COMPARE_SHORTLIST_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("sift-compare-change", { detail: next }));
  }
  return next;
}

export function toggleCompareShortlistId(id: string): string[] {
  const current = readCompareShortlist();
  if (current.includes(id)) {
    return writeCompareShortlist(current.filter((item) => item !== id));
  }
  if (current.length >= MAX_COMPARE_LISTINGS) return current;
  return writeCompareShortlist([...current, id]);
}

export function removeCompareShortlistId(id: string): string[] {
  return writeCompareShortlist(readCompareShortlist().filter((item) => item !== id));
}

export function clearCompareShortlist(): string[] {
  return writeCompareShortlist([]);
}

export function parseCompareIdsParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, MAX_COMPARE_LISTINGS);
}
