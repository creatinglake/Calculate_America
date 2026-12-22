import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fromDataFile, mean } from './distribution';
import { FIFTH_KEYS, FIFTH_LIMITS, FIFTH_RANGE, fifthShares, fromFifthShares, moveFifth, SLIDER_KEYS, sliderShare, type FifthShares } from './fifths';
import { buildQuantile } from './quantile';
import { groupShares } from './stats';
import { loadData } from './test/data';

const file = loadData('us-ptinc');
const today = fromDataFile(file, 2023), d1963 = fromDataFile(file, 1963);
const now = fifthShares(today);
const sum = (s: FifthShares) => FIFTH_KEYS.reduce((a, k) => a + s[k], 0);
const perPerson = (s: FifthShares) => FIFTH_KEYS.map((k) => s[k] / (FIFTH_RANGE[k][1] - FIFTH_RANGE[k][0]));

describe('fifths', () => {
  it('cover all income, with the same top 1% as the six groups', () => {
    const g = groupShares(today);
    expect(sum(now)).toBeCloseTo(1, 9);
    expect(now.top1).toBeCloseTo(g.t09 + g.t009 + g.t001, 9);
  });

  it("today's shares give back today's distribution", () => {
    const r = fromFifthShares(today, now);
    expect(r.ok).toBe(true);
    if (r.ok) r.dist.avg.forEach((a, i) => expect(a / today.avg[i]!).toBeCloseTo(1, 6));
  });

  it('rebuild 1963 shares on the shape of today, keeping the average', () => {
    const target = fifthShares(d1963);
    const r = fromFifthShares(today, target);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = fifthShares(r.dist);
    for (const k of FIFTH_KEYS) expect(got[k]).toBeCloseTo(target[k], 7);
    expect(mean(r.dist)).toBeCloseTo(mean(today), 2);
  });

  it('refuses a lower fifth earning more per person', () => {
    expect(fromFifthShares(today, { ...now, q1: now.q2, q2: now.q1 })).toEqual({ ok: false, reason: 'order' });
  });
});

describe('moving a slider', () => {
  it('raising a group takes from the top 1% first and leaves the others alone', () => {
    const s = moveFifth(now, 'q2', now.q2 + 0.02);
    expect(s.q2).toBeCloseTo(now.q2 + 0.02, 9);
    expect(s.top1).toBeCloseTo(now.top1 - 0.02, 9);
    for (const k of ['q1', 'q3', 'q4', 'q5'] as const) expect(s[k]).toBeCloseTo(now[k], 9);
  });

  it('lowering a group gives to the top 1%', () => {
    const s = moveFifth(now, 'q4', now.q4 - 0.02);
    expect(s.top1).toBeCloseTo(now.top1 + 0.02, 9);
    for (const k of ['q1', 'q2', 'q3', 'q5'] as const) expect(s[k]).toBeCloseTo(now[k], 9);
  });

  it('the bottom, top 20% and top 1% sliders can each reach everyone equal in one move', () => {
    for (const s of [moveFifth(now, 'q1', 0.2), moveFifth(now, 'top1', 0.01), moveFifth(now, 'top20', 0.2)]) {
      perPerson(s).forEach((x) => expect(x).toBeCloseTo(1, 6));
      const r = fromFifthShares(today, s);
      expect(r.ok).toBe(true);
      if (r.ok) r.dist.avg.forEach((a) => expect(a / mean(today)).toBeCloseTo(1, 4));
    }
  });

  it('lowering the top 20% takes from the top 1% first', () => {
    const s = moveFifth(now, 'top20', now.q5 + now.top1 - 0.04);
    expect(s.top1).toBeCloseTo(now.top1 - 0.04, 9);
    expect(s.q5).toBeCloseTo(now.q5, 9);
    for (const k of ['q1', 'q2', 'q3', 'q4'] as const) expect(s[k]).toBeCloseTo(now[k] + 0.01, 9);
  });

  it('from everyone equal, a middle group can still be raised', () => {
    const s = moveFifth(moveFifth(now, 'q1', 0.2), 'q3', 0.25);
    expect(s.q3).toBeCloseTo(0.25, 9);
    expect(s.q1).toBeCloseTo(0.125, 6);
    expect(s.top1).toBeCloseTo(0.0125, 6);
  });

  it('any run of moves stays in order, adds up, and can be calculated', () => {
    const move = fc.tuple(fc.constantFrom(...SLIDER_KEYS), fc.double({ min: 0, max: 1, noNaN: true }));
    fc.assert(fc.property(fc.array(move, { minLength: 1, maxLength: 6 }), (moves) => {
      let s = now;
      for (const [k, t] of moves) {
        const [lo, hi] = FIFTH_LIMITS[k];
        const want = lo + t * (hi - lo);
        s = moveFifth(s, k, want);
        // No dead ends: the slider goes where it is put.
        expect(sliderShare(s, k)).toBeCloseTo(want, 6);
      }
      expect(sum(s)).toBeCloseTo(1, 9);
      perPerson(s).forEach((x, i, a) => { if (i) expect(x).toBeGreaterThanOrEqual(a[i - 1]! - 1e-6); });
      const r = fromFifthShares(today, s);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const got = fifthShares(r.dist);
      for (const k of FIFTH_KEYS) expect(got[k]).toBeCloseTo(s[k], 5);
      const Q = buildQuantile(r.dist);
      let last = -Infinity;
      for (let p = 0.02; p < 0.999; p += 0.02) {
        const q = Q.q(p);
        expect(Number.isFinite(q)).toBe(true);
        expect(q).toBeGreaterThanOrEqual(last - 1);
        last = q;
      }
    }), { numRuns: 300 });
  });
});
