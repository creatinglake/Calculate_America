/** Income slider stops: $1,000 apart where most people are, wider further up. */
const range = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) }, (_, i) => from + i * step);

export const INCOME_STOPS = [...range(5_000, 100_000, 1_000), ...range(100_000, 250_000, 5_000), ...range(250_000, 1_000_000, 25_000), 1_000_000];

/** The stop nearest an income; past either end it stays at that end. */
export function stopFor(income: number): number {
  let best = 0;
  INCOME_STOPS.forEach((s, i) => { if (Math.abs(s - income) < Math.abs(INCOME_STOPS[best]! - income)) best = i; });
  return best;
}
