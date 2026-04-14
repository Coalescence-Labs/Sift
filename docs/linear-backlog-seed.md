# Linear Backlog Seed (Sift)

Use this as the issue seed once Linear access is approved.

## Project

- Name: `Sift`
- Suggested epics:
  - Foundation
  - IngestionAndSources
  - AICore
  - UXAndDesignSystem
  - PWAAndMobile
  - ObservabilityAndReliability
  - QAAndRelease

## Initial Issues

1. Scaffold monorepo foundation with Bun workspaces
2. Define canonical listing schema and source adapter contract
3. Build SF mock listing dataset and fixtures
4. Implement listings API route with structured filters
5. Add NLP query parser for free-text filters
6. Integrate Mastra memory abstraction (Redis short-term + Postgres/pgvector long-term)
7. Build Sift homepage with search and listing cards
8. Add observability baseline (logs and metrics)
9. Add e2e + API tests for listing search
