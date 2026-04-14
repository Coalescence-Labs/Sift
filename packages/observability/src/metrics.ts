const counters = new Map<string, number>();

export function incrementMetric(metric: string): void {
  counters.set(metric, (counters.get(metric) ?? 0) + 1);
}

export function getMetric(metric: string): number {
  return counters.get(metric) ?? 0;
}
