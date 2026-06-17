import { and, eq } from "drizzle-orm";
import { ensureDb, getDb } from "../client";
import { savedSearches } from "../schema";

export type SavedSearchRecord = {
  id: string;
  userId: string;
  name: string;
  params: Record<string, string>;
  createdAt: string;
};

export class SavedSearchesRepository {
  private async db() {
    await ensureDb();
    return getDb();
  }

  async list(userId: string): Promise<SavedSearchRecord[]> {
    const db = await this.db();
    const rows = await db.select().from(savedSearches).where(eq(savedSearches.userId, userId));
    return rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      name: row.name,
      params: row.params,
      createdAt: row.createdAt,
    }));
  }

  async create(userId: string, name: string, params: Record<string, string>): Promise<SavedSearchRecord> {
    const db = await this.db();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await db.insert(savedSearches).values({ id, userId, name, params, createdAt });
    return { id, userId, name, params, createdAt };
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const db = await this.db();
    const result = await db
      .delete(savedSearches)
      .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)))
      .returning({ id: savedSearches.id });
    return result.length > 0;
  }
}
