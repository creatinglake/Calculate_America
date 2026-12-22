import { expect, it } from 'vitest';
import { INCOME_STOPS, stopFor } from './incomeSlider';

it('stops rise, and every stop finds itself', () => {
  INCOME_STOPS.forEach((s, i) => {
    expect(stopFor(s)).toBe(i);
    if (i) expect(s).toBeGreaterThan(INCOME_STOPS[i - 1]!);
  });
});
it('stays at the ends for very small and very large incomes', () => {
  expect(stopFor(0)).toBe(0);
  expect(INCOME_STOPS[stopFor(9e9)]).toBe(1_000_000);
});
