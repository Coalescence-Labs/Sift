# Sift

Sift is an AI-assisted home discovery platform focused on San Francisco for Phase 1.

## Tech Stack

- Bun workspaces monorepo
- Next.js App Router (`apps/web`)
- Bun worker (`apps/worker`)
- Shared domain/data/ai/observability packages (`packages/*`)

## Quick Start

```bash
bun install
bun run dev:web
```

Worker:

```bash
bun run dev:worker
```

## Current MVP Slice

- Sift design language tokens in `apps/web/src/styles/tokens.css`
- Listings API route in `apps/web/src/app/api/listings/route.ts`
- Natural language query parsing and memory-aware ranking hooks
- Mock SF dataset for prototyping
