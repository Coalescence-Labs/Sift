import { and, eq } from "drizzle-orm";
import { ensureDb, getDb } from "../client";
import { favorites } from "../schema";

export class FavoritesRepository {
  private async db() {
    await ensureDb();
    return getDb();
  }

  async list(userId: string): Promise<string[]> {
    const db = await this.db();
    const rows = await db
      .select({ listingId: favorites.listingId })
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return rows.map((r) => r.listingId);
  }

  async add(userId: string, listingId: string): Promise<void> {
    const db = await this.db();
    const id = `${userId}:${listingId}`;
    await db
      .insert(favorites)
      .values({ id, userId, listingId })
      .onConflictDoNothing({ target: favorites.id });
  }

  async remove(userId: string, listingId: string): Promise<boolean> {
    const db = await this.db();
    const id = `${userId}:${listingId}`;
    const result = await db.delete(favorites).where(eq(favorites.id, id));
    return result.count > 0;
  }

  async has(userId: string, listingId: string): Promise<boolean> {
    const db = await this.db();
    const rows = await db
      .select({ id: favorites.id })
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.listingId, listingId)))
      .limit(1);
    return rows.length > 0;
  }
}
