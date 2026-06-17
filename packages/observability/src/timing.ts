const MAX_SAMPLES = 200;
const durationsByRoute = new Map<string, number[]>();

export function startTimer(): () => number {
  const start = performance.now();
  return () => Math.round(performance.now() - start);
}

export function recordRequestDuration(route: string, ms: number): void {
  const samples = durationsByRoute.get(route) ?? [];
  samples.push(ms);
  if (samples.length > MAX_SAMPLES) {
    samples.shift();
  }
  durationsByRoute.set(route, samples);
}

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, index)] ?? 0;
}

export function getRequestDurationStats(route?: string): {
  count: number;
  p50Ms: number;
  p95Ms: number;
} {
  const samples = route ? (durationsByRoute.get(route) ?? []) : [...durationsByRoute.values()].flat();
  const sorted = [...samples].sort((a, b) => a - b);
  return {
    count: sorted.length,
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
  };
}

const processStartedAt = Date.now();

export function getUptimeSeconds(): number {
  return Math.floor((Date.now() - processStartedAt) / 1000);
}

export function resetTimingSamples(): void {
  durationsByRoute.clear();
}
