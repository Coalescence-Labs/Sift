import type { Listing } from "@sift/core";
import { and, desc, eq, gte, ilike, inArray, lte, notInArray, or, sql } from "drizzle-orm";
import { ensureDb, getDb } from "../client";
import { listings } from "../schema";

export type ListingSearchInput = {
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  maxBeds?: number;
  minBaths?: number;
  maxBaths?: number;
  minSqft?: number;
  maxSqft?: number;
  laundryOption?: "in_unit" | "on_site" | "none";
  flooringType?: string;
  excludeFlooringType?: string;
  lightingLevel?: "low" | "medium" | "high";
  neighborhoods?: string[];
  ids?: string[];
};

function rowToListing(row: typeof listings.$inferSelect): Listing {
  return {
    id: row.id,
    source: row.source,
    title: row.title,
    neighborhood: row.neighborhood,
    address: row.address ?? undefined,
    price: row.price,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    sqft: row.sqft ?? undefined,
    flooringType: row.flooringType ?? undefined,
    lightingLevel: (row.lightingLevel as Listing["lightingLevel"]) ?? undefined,
    laundryOption: (row.laundryOption as Listing["laundryOption"]) ?? undefined,
    imageUrls: row.imageUrls ?? [],
    listedAt: row.listedAt,
    url: row.url,
    score: row.score,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
  };
}

export class DbListingsRepository {
  private async db() {
    await ensureDb();
    return getDb();
  }

  async count(): Promise<number> {
    const db = await this.db();
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(listings);
    return result[0]?.count ?? 0;
  }

  async findById(id: string): Promise<Listing | null> {
    const db = await this.db();
    const rows = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
    return rows[0] ? rowToListing(rows[0]) : null;
  }

  async search(input: ListingSearchInput): Promise<Listing[]> {
    const db = await this.db();
    const conditions = [];

    if (input.ids?.length) {
      conditions.push(inArray(listings.id, input.ids));
    }
    if (input.minPrice !== undefined) conditions.push(gte(listings.price, input.minPrice));
    if (input.maxPrice !== undefined) conditions.push(lte(listings.price, input.maxPrice));
    if (input.minBeds !== undefined) conditions.push(gte(listings.bedrooms, input.minBeds));
    if (input.maxBeds !== undefined) conditions.push(lte(listings.bedrooms, input.maxBeds));
    if (input.minBaths !== undefined) conditions.push(gte(listings.bathrooms, input.minBaths));
    if (input.maxBaths !== undefined) conditions.push(lte(listings.bathrooms, input.maxBaths));
    if (input.minSqft !== undefined) conditions.push(gte(listings.sqft, input.minSqft));
    if (input.maxSqft !== undefined) conditions.push(lte(listings.sqft, input.maxSqft));
    if (input.laundryOption) conditions.push(eq(listings.laundryOption, input.laundryOption));
    if (input.flooringType) conditions.push(eq(listings.flooringType, input.flooringType));
    if (input.excludeFlooringType) {
      conditions.push(
        or(
          sql`${listings.flooringType} IS NULL`,
          sql`${listings.flooringType} <> ${input.excludeFlooringType}`,
        )!,
      );
    }
    if (input.lightingLevel) conditions.push(eq(listings.lightingLevel, input.lightingLevel));
    if (input.neighborhoods?.length) {
      conditions.push(
        inArray(
          listings.neighborhood,
          input.neighborhoods.map((n) => n),
        ),
      );
    }
    if (input.q) {
      const pattern = `%${input.q}%`;
      conditions.push(
        or(
          ilike(listings.title, pattern),
          ilike(listings.neighborhood, pattern),
          ilike(listings.address, pattern),
        )!,
      );
    }

    const where = conditions.length ? and(...conditions) : undefined;
    const rows = await db.select().from(listings).where(where).orderBy(desc(listings.listedAt));
    return rows.map(rowToListing);
  }

  async upsertMany(items: Listing[], rawPayloads?: Map<string, unknown>): Promise<number> {
    if (items.length === 0) return 0;
    const db = await this.db();
    const now = new Date().toISOString();

    for (const item of items) {
      await db
        .insert(listings)
        .values({
          id: item.id,
          source: item.source,
          title: item.title,
          neighborhood: item.neighborhood,
          address: item.address ?? null,
          price: item.price,
          bedrooms: item.bedrooms,
          bathrooms: item.bathrooms,
          sqft: item.sqft ?? null,
          flooringType: item.flooringType ?? null,
          lightingLevel: item.lightingLevel ?? null,
          laundryOption: item.laundryOption ?? null,
          imageUrls: item.imageUrls,
          listedAt: item.listedAt,
          url: item.url,
          score: item.score,
          latitude: item.latitude ?? null,
          longitude: item.longitude ?? null,
          rawPayload: rawPayloads?.get(item.id) ?? null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: listings.id,
          set: {
            source: item.source,
            title: item.title,
            neighborhood: item.neighborhood,
            address: item.address ?? null,
            price: item.price,
            bedrooms: item.bedrooms,
            bathrooms: item.bathrooms,
            sqft: item.sqft ?? null,
            flooringType: item.flooringType ?? null,
            lightingLevel: item.lightingLevel ?? null,
            laundryOption: item.laundryOption ?? null,
            imageUrls: item.imageUrls,
            listedAt: item.listedAt,
            url: item.url,
            score: item.score,
            latitude: item.latitude ?? null,
            longitude: item.longitude ?? null,
            rawPayload: rawPayloads?.get(item.id) ?? null,
            updatedAt: now,
          },
        });
    }

    return items.length;
  }

  async deleteNotIn(ids: string[]): Promise<number> {
    const db = await this.db();
    if (ids.length === 0) {
      const result = await db.delete(listings);
      return result.count;
    }
    const result = await db.delete(listings).where(notInArray(listings.id, ids));
    return result.count;
  }
}
