import { eq } from "drizzle-orm";
import { ensureDb, getDb } from "../client";
import { userMemory } from "../schema";

export type UserMemoryRecord = {
  userId: string;
  lastQuery?: string;
  preferredNeighborhoods?: string[];
  preferredFlooring?: string[];
  maxBudgetHint?: number;
  updatedAt: string;
};

export class PostgresMastraStore {
  private async db() {
    await ensureDb();
    return getDb();
  }

  async get(userId: string): Promise<UserMemoryRecord | null> {
    const db = await this.db();
    const rows = await db.select().from(userMemory).where(eq(userMemory.userId, userId)).limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      userId: row.userId,
      lastQuery: row.lastQuery ?? undefined,
      preferredNeighborhoods: row.preferredNeighborhoods ?? [],
      preferredFlooring: row.preferredFlooring ?? [],
      maxBudgetHint: row.maxBudgetHint ?? undefined,
      updatedAt: row.updatedAt,
    };
  }

  async upsert(record: UserMemoryRecord): Promise<void> {
    const db = await this.db();
    await db
      .insert(userMemory)
      .values({
        userId: record.userId,
        lastQuery: record.lastQuery ?? null,
        preferredNeighborhoods: record.preferredNeighborhoods ?? [],
        preferredFlooring: record.preferredFlooring ?? [],
        maxBudgetHint: record.maxBudgetHint ?? null,
        updatedAt: record.updatedAt,
      })
      .onConflictDoUpdate({
        target: userMemory.userId,
        set: {
          lastQuery: record.lastQuery ?? null,
          preferredNeighborhoods: record.preferredNeighborhoods ?? [],
          preferredFlooring: record.preferredFlooring ?? [],
          maxBudgetHint: record.maxBudgetHint ?? null,
          updatedAt: record.updatedAt,
        },
      });
  }
}
