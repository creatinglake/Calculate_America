/** Income slider stops: every $1,000 up to $200,000, wider further up. */
const range = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) }, (_, i) => from + i * step);

export const INCOME_STOPS = [...range(1_000, 200_000, 1_000), ...range(200_000, 500_000, 10_000), ...range(500_000, 1_000_000, 50_000), 1_000_000];

/** The stop nearest an income; past either end it stays at that end. */
export function stopFor(income: number): number {
  let best = 0;
  INCOME_STOPS.forEach((s, i) => { if (Math.abs(s - income) < Math.abs(INCOME_STOPS[best]! - income)) best = i; });
  return best;
}
