import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fromDataFile, type DataFile } from '../engine';
import { breakEven, leak } from './tradeoffs';

const file = JSON.parse(readFileSync('public/data/us-ptinc.json', 'utf8')) as DataFile;

describe('trade-offs', () => {
  it("matches the paper's worked example", () => {
    expect(leak(0.35, 1.6, 0.5)).toBeCloseTo(0.431, 3);
  });
  it('shrinking the total by the break-even amount undoes the gain', () => {
    for (const r of breakEven(fromDataFile(file, 2023), fromDataFile(file, 1963), [0.25, 0.5, 0.75, 0.99])) {
      expect((1 + r.change) * (1 - r.shrink)).toBeCloseTo(1, 10);
    }
  });
  it('is zero for the same division', () => {
    const t = fromDataFile(file, 2023);
    expect(breakEven(t, t, [0.5])[0]!.change).toBeCloseTo(0, 6);
  });
});
