import { z } from "zod";

export const MAX_LOCATION_QUERY_LENGTH = 96;
const MIN_LOCATION_QUERY_LENGTH = 2;
const PRINTABLE_ASCII_REGEX = /^[\x20-\x7E]+$/;
const SAFE_LOCATION_CHAR_REGEX = /^[A-Za-z0-9\s,.'#&/()\-]+$/;

export type LocationQueryValidationResult =
  | {
      ok: true;
      normalized: string;
      elapsedMs: number;
    }
  | {
      ok: false;
      error: string;
      elapsedMs: number;
    };

export type BasicLocationQueryValidationResult =
  | {
      ok: true;
      normalized: string;
    }
  | {
      ok: false;
      error: string;
    };

export function normalizeLocationQueryInput(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function validateNormalizedLocationQuery(normalized: string): string | undefined {
  if (normalized.length < MIN_LOCATION_QUERY_LENGTH) {
    return "Location must be at least 2 characters.";
  }
  if (normalized.length > MAX_LOCATION_QUERY_LENGTH) {
    return `Location must be ${MAX_LOCATION_QUERY_LENGTH} characters or fewer.`;
  }
  if (!PRINTABLE_ASCII_REGEX.test(normalized)) {
    return "Location contains unsupported characters.";
  }
  if (!SAFE_LOCATION_CHAR_REGEX.test(normalized)) {
    return "Use letters, numbers, spaces, and , . ' # & / ( ) - only.";
  }
  if (!/[A-Za-z0-9]/.test(normalized)) {
    return "Location must include at least one letter or number.";
  }
  return undefined;
}

export function validateLocationQueryInput(raw: string): BasicLocationQueryValidationResult {
  const normalized = normalizeLocationQueryInput(raw);
  const error = validateNormalizedLocationQuery(normalized);
  if (error) return { ok: false, error };
  return { ok: true, normalized };
}

export function validateLocationQueryWithTiming(
  raw: string,
  maxValidationMs = 150,
): LocationQueryValidationResult {
  const start = Date.now();
  const base = validateLocationQueryInput(raw);
  const elapsedMs = Date.now() - start;

  if (elapsedMs > maxValidationMs) {
    return {
      ok: false,
      error: "Location validation timed out. Please try a shorter input.",
      elapsedMs,
    };
  }

  if (!base.ok) return { ...base, elapsedMs };
  return { ...base, elapsedMs };
}

export const locationQuerySchema = z.string().transform(normalizeLocationQueryInput).superRefine((value, ctx) => {
  const error = validateNormalizedLocationQuery(value);
  if (error) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: error,
    });
  }
});
