import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fromDataFile, mean } from './distribution';
import { FIFTH_KEYS, fifthShares, fromFifthShares, moveFifth } from './fifths';
import { groupShares } from './stats';
import { loadData } from './test/data';

const file = loadData('us-ptinc');
const today = fromDataFile(file, 2023), d1963 = fromDataFile(file, 1963);

describe('fifths', () => {
  it('cover all income, with the same top 1% as the six groups', () => {
    const f = fifthShares(today), g = groupShares(today);
    expect(FIFTH_KEYS.reduce((a, k) => a + f[k], 0)).toBeCloseTo(1, 9);
    expect(f.top1).toBeCloseTo(g.t09 + g.t009 + g.t001, 9);
  });

  it('rebuild 1963 shares on the shape of today, keeping the average', () => {
    const target = fifthShares(d1963);
    const r = fromFifthShares(today, target);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = fifthShares(r.dist);
    for (const k of FIFTH_KEYS) expect(got[k]).toBeCloseTo(target[k], 9);
    expect(mean(r.dist)).toBeCloseTo(mean(today), 4);
  });

  it('refuses a lower fifth earning more per person', () => {
    const s = fifthShares(today);
    expect(fromFifthShares(today, { ...s, q1: s.q2, q2: s.q1 })).toEqual({ ok: false, reason: 'order' });
  });

  it('any slider move ends on a division that can be built', () => {
    fc.assert(fc.property(fc.constantFrom(...FIFTH_KEYS), fc.double({ min: 0, max: 0.99, noNaN: true }), (key, v) => {
      const s = moveFifth(today, fifthShares(today), key, v);
      expect(FIFTH_KEYS.reduce((a, k) => a + s[k], 0)).toBeCloseTo(1, 9);
      expect(fromFifthShares(today, s).ok).toBe(true);
    }), { numRuns: 60 });
  });
});
