/**
 * The country in fifths, with the top 1% split out of the top fifth: the
 * groups the simple calculator shows and lets people set.
 */
import { applyFactors, evenFactorsFor, type BuildResult } from './builders';
import { binShares, type Distribution } from './distribution';
import { binsInRange } from './groups';

export const FIFTH_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'top1'] as const;
export type FifthKey = (typeof FIFTH_KEYS)[number];
/** Shares of all income. q5 is the top fifth without the top 1%. */
export type FifthShares = Record<FifthKey, number>;

export const FIFTH_RANGE: Record<FifthKey, readonly [number, number]> = {
  q1: [0, 0.2], q2: [0.2, 0.4], q3: [0.4, 0.6], q4: [0.6, 0.8], q5: [0.8, 0.99], top1: [0.99, 1],
};

export function fifthShares(d: Distribution): FifthShares {
  const s = binShares(d);
  const out = {} as FifthShares;
  for (const k of FIFTH_KEYS) out[k] = binsInRange(d.p0, d.p1, FIFTH_RANGE[k]).reduce((a, i) => a + s[i]!, 0);
  return out;
}

/** The same method as fromGroupShares, for fifths. */
export function fromFifthShares(reference: Distribution, target: FifthShares): BuildResult {
  const v = FIFTH_KEYS.map((k) => target[k]);
  if (Math.abs(v.reduce((a, b) => a + b, 0) - 1) > 1e-6 || v.some((x) => x < 0)) return { ok: false, reason: 'sum' };
  const per = FIFTH_KEYS.map((k) => target[k] / (FIFTH_RANGE[k][1] - FIFTH_RANGE[k][0]));
  if (per.some((x, i) => i > 0 && x <= per[i - 1]!)) return { ok: false, reason: 'order' };
  return applyFactors(reference, evenFactorsFor(reference, FIFTH_KEYS.map((k) => FIFTH_RANGE[k]), v));
}

function setShare(s: FifthShares, key: FifthKey, value: number): FifthShares {
  const rest = 1 - s[key];
  const out = { ...s, [key]: value };
  for (const k of FIFTH_KEYS) if (k !== key) out[k] = (s[k] / rest) * (1 - value);
  return out;
}

/**
 * Move one group's share; the others give or take in proportion. The move
 * stops at the last share that still leaves every group better off per person
 * than the one below it, so the sliders can't reach an impossible division.
 */
export function moveFifth(reference: Distribution, s: FifthShares, key: FifthKey, value: number): FifthShares {
  const works = (v: number) => fromFifthShares(reference, setShare(s, key, v)).ok;
  if (works(value)) return setShare(s, key, value);
  let good = s[key], bad = value;
  for (let i = 0; i < 12; i++) {
    const mid = (good + bad) / 2;
    if (works(mid)) good = mid;
    else bad = mid;
  }
  return setShare(s, key, good);
}
