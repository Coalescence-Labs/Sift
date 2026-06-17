# Sift

Sift is an AI-assisted home discovery platform focused on San Francisco for Phase 1.

## Features

- Natural-language search with neighborhood, price, bed/bath, and amenity parsing
- URL-synced structured filters with active filter chips
- Memory-aware ranking that learns from searches and favorites
- List + map browse layouts with bidirectional highlight sync
- Listing detail pages with favorites
- Saved searches panel
- Anonymous session cookies with persisted preferences
- Postgres-backed listings (Docker) or embedded PGlite for zero-config local dev
- Optional Bridge RESO MLS integration when credentials are configured

## Tech Stack

- Bun workspaces monorepo
- Next.js App Router (`apps/web`)
- Bun worker (`apps/worker`) for listing sync
- Drizzle ORM + Postgres / PGlite (`packages/db`)
- Shared domain, data, AI, and observability packages

## Quick Start

```bash
bun install

# Option A: embedded database (zero setup)
export DATABASE_URL=pglite://memory
bun run db:seed
bun run dev:web

# Option B: Postgres via Docker
docker compose up -d postgres
export DATABASE_URL=postgres://sift:sift@localhost:5432/sift
bun run db:setup
bun run dev:web
```

Worker sync (seeds/syncs listings into the database):

```bash
bun run dev:worker
```

Copy [`.env.example`](.env.example) for optional Google Maps and Bridge MLS keys.

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev:web` | Start Next.js dev server |
| `bun run dev:worker` | Run ingestion sync worker |
| `bun run db:migrate` | Apply database migrations |
| `bun run db:seed` | Seed mock SF listings if empty |
| `bun run db:setup` | Migrate + seed |
| `bun run test` | Run Vitest unit/integration tests |
| `bun run test:coverage` | Tests with ≥80% line coverage gate |
| `bun run test:e2e` | Playwright end-to-end tests |
| `bun run typecheck` | TypeScript check all packages |
| `bun run build` | Production build |

## Architecture

```
apps/web          Next.js UI + API routes
apps/worker       Listing sync → database
packages/core     Listing schema, filters, sort
packages/ai       NLP parser, memory learning, ranking
packages/data     Source adapters (mock, Bridge RESO)
packages/db       Drizzle schema + repositories
packages/observability  Structured logs + metrics
```

## API Routes

- `GET /api/listings` — search with NLP + filters
- `GET /api/listings/[id]` — single listing
- `GET/POST/DELETE /api/favorites` — user favorites
- `GET/POST/DELETE /api/saved-searches` — saved filter presets
- `POST /api/events` — listing view / favorite telemetry for memory
- `GET /api/health` — database and adapter health

## Testing

Unit tests cover `@sift/core`, `@sift/ai`, `@sift/data`, `@sift/db`, and web components. Playwright e2e tests cover homepage → browse navigation and listing display. CI enforces ≥80% line coverage.
