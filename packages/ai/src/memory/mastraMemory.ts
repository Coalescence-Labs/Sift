export type UserMemoryRecord = {
  userId: string;
  lastQuery?: string;
  preferredNeighborhoods?: string[];
  preferredFlooring?: string[];
  maxBudgetHint?: number;
  updatedAt: string;
};

// This interface is intentionally storage-agnostic so we can plug Mastra
// with Redis (short-term) and Postgres/pgvector (long-term) implementations.
export interface MastraMemoryStore {
  get(userId: string): Promise<UserMemoryRecord | null>;
  upsert(record: UserMemoryRecord): Promise<void>;
}

export class InMemoryMastraStore implements MastraMemoryStore {
  private readonly cache = new Map<string, UserMemoryRecord>();

  async get(userId: string): Promise<UserMemoryRecord | null> {
    return this.cache.get(userId) ?? null;
  }

  async upsert(record: UserMemoryRecord): Promise<void> {
    this.cache.set(record.userId, record);
  }
}
