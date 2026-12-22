/**
 * The country in fifths, with the top 1% split out of the top fifth: the
 * groups the simple calculator shows and lets people set.
 */
import { deriveThresholds, type BuildResult } from './builders';
import { binShares, width, type Distribution } from './distribution';
import { binsInRange } from './groups';

export const FIFTH_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'top1'] as const;
export type FifthKey = (typeof FIFTH_KEYS)[number];
/** Shares of all income. q5 is the top fifth without the top 1%. */
export type FifthShares = Record<FifthKey, number>;

export const FIFTH_RANGE: Record<FifthKey, readonly [number, number]> = {
  q1: [0, 0.2], q2: [0.2, 0.4], q3: [0.4, 0.6], q4: [0.6, 0.8], q5: [0.8, 0.99], top1: [0.99, 1],
};

const POP = [0.2, 0.2, 0.2, 0.2, 0.19, 0.01] as const;
const N = POP.length;
const TOP = N - 1;
const EPS = 1e-9;

export function fifthShares(d: Distribution): FifthShares {
  const s = binShares(d);
  const out = {} as FifthShares;
  for (const k of FIFTH_KEYS) out[k] = binsInRange(d.p0, d.p1, FIFTH_RANGE[k]).reduce((a, i) => a + s[i]!, 0);
  return out;
}

/**
 * Build a distribution with these group shares, keeping the average of
 * `reference`. Inside a group, incomes keep the reference's pattern around the
 * group's average. Where two neighbouring groups are too close for that (the
 * top of one would pass the bottom of the next), the spread inside both is
 * narrowed just enough. So every ordered set of shares works, down to
 * everyone having the same.
 */
export function fromFifthShares(reference: Distribution, target: FifthShares): BuildResult {
  const v = FIFTH_KEYS.map((k) => target[k]);
  if (Math.abs(v.reduce((a, b) => a + b, 0) - 1) > 1e-6 || v.some((x) => x < -EPS)) return { ok: false, reason: 'sum' };
  const shares = binShares(reference);
  const bins = FIFTH_KEYS.map((k) => binsInRange(reference.p0, reference.p1, FIFTH_RANGE[k]));
  let mean = 0;
  for (let i = 0; i < reference.avg.length; i++) mean += width(reference, i) * reference.avg[i]!;
  const M = v.map((x, g) => (x / POP[g]!) * mean);
  if (M.some((x, g) => g > 0 && x < M[g - 1]! - 1e-6 * mean)) return { ok: false, reason: 'order' };
  // Each bin's income relative to its group's average, in the reference.
  const rel = bins.map((idx, g) => {
    const share = idx.reduce((a, i) => a + shares[i]!, 0);
    return idx.map((i) => reference.avg[i]! / ((share / POP[g]!) * mean));
  });
  // How much of the usual spread fits at each edge between groups.
  const fit = M.slice(1).map((upper, g) => {
    const lower = M[g]!;
    const need = lower * (rel[g]![rel[g]!.length - 1]! - 1) + upper * (1 - rel[g + 1]![0]!);
    return need <= 0 ? 1 : Math.min(1, Math.max(0, upper - lower) / need);
  });
  const avg = new Array<number>(reference.avg.length).fill(0);
  bins.forEach((idx, g) => {
    const spread = Math.min(fit[g - 1] ?? 1, fit[g] ?? 1);
    idx.forEach((i, j) => { avg[i] = M[g]! * (1 + spread * (rel[g]![j]! - 1)); });
  });
  // Remove rounding-size dips.
  for (let i = 1; i < avg.length; i++) avg[i] = Math.max(avg[i]!, avg[i - 1]!);
  return { ok: true, dist: { p0: reference.p0, p1: reference.p1, avg, thr: deriveThresholds(avg) } };
}

/** The level x at which f, a rising function, reaches `goal`. */
function solve(f: (x: number) => number, goal: number, lo: number, hi: number): number {
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < goal) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** What people can set: the five fifths, and the top 1% inside the top fifth. */
export const SLIDER_KEYS = ['q1', 'q2', 'q3', 'q4', 'top20', 'top1'] as const;
export type SliderKey = (typeof SLIDER_KEYS)[number];

export const sliderShare = (s: FifthShares, key: SliderKey) => (key === 'top20' ? s.q5 + s.top1 : s[key]);

/**
 * Move one group's share. Working in income per person:
 *
 * - Raising a group takes from the top 1%. Once the top 1% has no more per
 *   person than the group below it, the two go down together, and so on. A
 *   group that would be passed is carried up instead. When everyone above has
 *   been levelled, the rest comes from the poorer groups, by the same
 *   percentage each.
 * - Lowering a group gives to the top 1%. Poorer groups that would be left
 *   with more are carried down.
 * - Lowering the top 1% shares the money evenly among everyone else; raising
 *   it takes the same percentage from everyone else.
 * - Lowering the top fifth takes from the top 1% first and shares the money
 *   evenly among the other four; raising it keeps the split inside it and
 *   takes the same percentage from the other four.
 *
 * Every other group stays where it is. The result is always in order, and
 * raising the bottom fifth to 20% makes everyone equal.
 */
export function moveFifth(s: FifthShares, key: SliderKey, value: number): FifthShares {
  if (key === 'top20') return moveTopFifth(s, value);
  const k = FIFTH_KEYS.indexOf(key);
  const m = FIFTH_KEYS.map((g, i) => s[g] / POP[i]!);
  const total = (x: readonly number[]) => x.reduce((a, b, i) => a + b * POP[i]!, 0);
  const want = Math.max(0, value) / POP[k]!;
  let out: number[];
  if (k === TOP) {
    if (want >= m[TOP]!) {
      const top = Math.min(want, 1 / POP[TOP]!);
      const scale = (1 - top * POP[TOP]!) / (1 - m[TOP]! * POP[TOP]!);
      out = m.map((x, i) => (i === TOP ? top : x * scale));
    } else {
      const top = Math.max(1, want);
      const lift = (c: number) => m.map((x, i) => (i === TOP ? top : Math.min(top, x + c)));
      out = lift(solve((c) => total(lift(c)), 1, 0, top));
    }
  } else if (want >= m[k]!) {
    const below = m.slice(0, k).reduce((a, x, i) => a + x * POP[i]!, 0);
    const people = POP.slice(k).reduce((a, b) => a + b, 0);
    const allLevel = (1 - below) / people;
    if (want <= allLevel || k === 0) {
      const level = Math.min(want, allLevel);
      const cap = (c: number) => m.map((x, i) => (i < k ? x : i === k ? level : Math.min(Math.max(x, level), c)));
      out = cap(solve((c) => total(cap(c)), 1, level, Math.max(level, m[TOP]!)));
    } else {
      const level = Math.min(want, 1 / people);
      const scale = below > 0 ? (1 - level * people) / below : 0;
      out = m.map((x, i) => (i < k ? x * scale : level));
    }
  } else {
    out = m.map((x, i) => (i <= k ? Math.min(x, want) : x));
    out[TOP] = (1 - total(out.map((x, i) => (i === TOP ? 0 : x)))) / POP[TOP]!;
  }
  const sum = total(out);
  return Object.fromEntries(FIFTH_KEYS.map((g, i) => [g, (out[i]! * POP[i]!) / sum])) as FifthShares;
}

function moveTopFifth(s: FifthShares, value: number): FifthShares {
  const now = s.q5 + s.top1, T = Math.min(1, Math.max(0.2, value));
  const lower = ['q1', 'q2', 'q3', 'q4'] as const;
  const out = { ...s };
  if (T >= now) {
    const down = now < 1 ? (1 - T) / (1 - now) : 0;
    for (const k of lower) out[k] = s[k] * down;
    out.q5 = s.q5 * (T / now);
    out.top1 = s.top1 * (T / now);
    return out;
  }
  // Top 1% first, then both level. The other four can't pass the rest of the top fifth.
  const rest = Math.max(Math.min(s.q5 / 0.19, T / 0.2), (1 - T) / 0.8);
  out.q5 = rest * 0.19;
  out.top1 = T - out.q5;
  const lift = (c: number) => lower.map((k) => Math.min(rest * 0.2, s[k] + c));
  const add = solve((c) => lift(c).reduce((a, b) => a + b, 0), 1 - T, 0, 0.2);
  lift(add).forEach((x, i) => { out[lower[i]!] = x; });
  return out;
}

/** The most (and least) each group can have while incomes stay in order. */
export const FIFTH_LIMITS: Record<SliderKey, readonly [number, number]> = {
  q1: [0, 0.2], q2: [0, 0.25], q3: [0, 1 / 3], q4: [0, 0.5], top20: [0.2, 1], top1: [0.01, 1],
};
