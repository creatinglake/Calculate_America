/**
 * The simple calculator: one income, years worked, one division of income.
 *
 * The person's pay is converted to the data's terms only to find their place
 * in the distribution. Every result is converted back, so "$50,000" stays
 * $50,000 on screen and the differences are in the same terms as their pay.
 */
import {
  accumulate, counterfactual, fromDataFile, fromFifthShares, mean, place, shapeOf,
  type DataFile, type Distribution, type FifthShares, type Shape,
} from '../engine';
import type { Comparisons, Macro } from '../data/load';

export type Choice = '1963' | '1980' | 'SE' | 'equal' | 'custom';

export interface SimpleData {
  file: DataFile;
  comparisons: Comparisons;
  year: number;
  today: Distribution;
  /** Every year's distribution, for adding up a working life. */
  shapes: ReadonlyMap<number, Shape>;
  compToWages: number;
  cpiRatio: number;
}

export function prepare(file: DataFile, comparisons: Comparisons, macro: Macro): SimpleData {
  const year = Math.max(...file.years);
  return {
    file, comparisons, year,
    today: fromDataFile(file, year),
    shapes: new Map(file.years.map((y) => [y, shapeOf(fromDataFile(file, y))] as const)),
    compToWages: macro.compToWages[String(macro.compToWagesYear)]!,
    cpiRatio: macro.cpi.ratio,
  };
}

/** The distribution for a choice, or null if custom shares can't be built. */
export function distributionFor(data: SimpleData, choice: Choice, custom: FifthShares | null): Distribution | null {
  switch (choice) {
    case '1963':
    case '1980':
      return fromDataFile(data.file, Number(choice));
    case 'SE': {
      const y = data.comparisons.areas.SE!.ptinc!;
      const bins = data.comparisons.bins;
      return { p0: bins.map((b) => b.p0), p1: bins.map((b) => b.p1), avg: y.avg, thr: y.thr };
    }
    case 'equal': {
      const m = mean(data.today);
      return { ...data.today, avg: data.today.avg.map(() => m), thr: data.today.thr.map(() => m) };
    }
    case 'custom': {
      if (!custom) return null;
      const r = fromFifthShares(data.today, custom);
      return r.ok ? r.dist : null;
    }
  }
}

/** Wealth under a choice, or null for custom shares, which only divide income. */
export function wealthFor(hweal: DataFile, comparisons: Comparisons, year: number, choice: Choice): Distribution | null {
  if (choice === '1963' || choice === '1980') return fromDataFile(hweal, Number(choice));
  if (choice === 'equal') {
    const today = fromDataFile(hweal, year), m = mean(today);
    return { ...today, avg: today.avg.map(() => m), thr: today.thr.map(() => m) };
  }
  const y = choice === 'SE' ? comparisons.areas.SE!.hweal : undefined;
  if (!y) return null;
  return { p0: comparisons.bins.map((b) => b.p0), p1: comparisons.bins.map((b) => b.p1), avg: y.avg, thr: y.thr };
}

/**
 * Most people start lower in line and climb. This is how much faster than
 * everyone else's a typical person's pay grows each year of work. Median
 * full-time pay is 20% higher at 45 to 54 than at 25 to 34 (BLS, third quarter
 * of 2026), or about 0.9% a year; it rises faster before that and levels off after.
 */
export const TYPICAL_CLIMB = 0.01;

/** Parts of all adults who would make more, and less, this year under a division. */
export function whoGains(today: Distribution, scenario: Distribution): { more: number; less: number } {
  const T = shapeOf(today), S = shapeOf(scenario), N = 1000;
  let more = 0, less = 0;
  for (let i = 0; i < N; i++) {
    const p = (i + 0.5) / N, d = counterfactual(p, T.mean, S) - T.Q.q(p);
    if (d > 1) more++;
    else if (d < -1) less++;
  }
  return { more: more / N, less: less / N };
}

export interface SimpleResult {
  percentile: number;
  newIncome: number;
  yearly: number;
  firstYear: number;
  /** Extra income added up over the years worked. */
  total: number;
  /** What the saved part has grown to. */
  wealth: number;
  /** The same if all of it were saved, so its sign doesn't depend on the savings slider. */
  wealthIfAll: number;
  byYear: { year: number; total: number; wealth: number }[];
}

export function simpleResult(
  data: SimpleData, scenario: Distribution,
  input: { income: number; couple: boolean; years: number; saveRate: number; realReturn: number; climb?: number },
): SimpleResult {
  const answers = { wages: input.income, selfEmployment: 0, capital: 0, pensions: 0, sharesFinances: input.couple };
  const mine = place(answers, data.compToWages, data.cpiRatio).perAdultDataDollars;
  // One data dollar per adult, in the person's own terms.
  const back = input.income / mine;
  const T = data.shapes.get(data.year)!, S = shapeOf(scenario);
  const percentile = T.Q.rank(mine);
  const newIncome = counterfactual(percentile, T.mean, S) * back;
  const firstYear = data.year - input.years + 1;
  // Each past year uses the place in line that person would have had by then.
  const climb = input.climb ?? TYPICAL_CLIMB;
  const flows = Array.from({ length: input.years }, (_, i) => {
    const year = firstYear + i;
    const then = T.Q.rank(mine / (1 + climb) ** (data.year - year));
    const now = data.shapes.get(year)!;
    return { year, amount: (counterfactual(then, now.mean, S) - now.Q.q(then)) * back };
  });
  const saved = accumulate(flows, input.saveRate, input.realReturn);
  let total = 0;
  const byYear = flows.map((f, i) => ({ year: f.year, total: (total += f.amount), wealth: saved.byYear[i]!.balance }));
  return { percentile, newIncome, yearly: newIncome - input.income, firstYear, total, wealth: saved.total, wealthIfAll: accumulate(flows, 1, input.realReturn).total, byYear };
}
