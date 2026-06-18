import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "apps/web/src"),
    },
  },
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    fileParallelism: false,
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts", "apps/**/*.test.tsx"],
    environmentMatchGlobs: [["apps/web/**", "jsdom"]],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: [
        "packages/core/src/**/*.ts",
        "packages/ai/src/**/*.ts",
        "packages/data/src/adapters/mock/**/*.ts",
        "packages/data/src/adapters/bridge/bridge.mapper.ts",
        "packages/data/src/adapters/errors.ts",
        "packages/data/src/ingestion/**/*.ts",
        "packages/data/src/providers/**/*.ts",
        "packages/data/src/mock/**/*.ts",
        "packages/db/src/**/*.ts",
        "packages/observability/src/**/*.ts",
        "apps/web/src/app/api/**/*.ts",
        "apps/web/src/lib/**/*.ts",
        "apps/web/src/components/search/**/*.tsx",
        "apps/web/src/components/ui/Button.tsx",
        "apps/web/src/components/ui/Chip.tsx",
        "apps/web/src/components/ui/EmptyState.tsx",
        "apps/web/src/components/ui/ErrorState.tsx",
        "apps/web/src/components/ui/Input.tsx",
        "apps/web/src/components/ui/Skeleton.tsx",
      ],
      exclude: [
        "**/*.test.ts",
        "**/*.test.tsx",
        "**/drizzle/**",
        "packages/data/src/adapters/bridge/bridge.client.ts",
        "packages/data/src/adapters/bridge/bridge.adapter.ts",
        "packages/db/src/migrate.ts",
        "**/index.ts",
      ],
      thresholds: {
        lines: 80,
      },
    },
  },
});
