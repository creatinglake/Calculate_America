import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { career, fifthShares, shapeOf } from '../engine';
import { loadData } from '../engine/test/data';
import type { Comparisons, Macro } from '../data/load';
import { TYPICAL_CLIMB, distributionFor, prepare, simpleResult, whoGains, type Choice } from './simple';

const json = <T,>(name: string) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8')) as T;
const data = prepare(loadData('us-ptinc'), json<Comparisons>('comparisons'), json<Macro>('us-macro'));
const input = { income: 50000, couple: false, years: 20, saveRate: 0.1, realReturn: 0.03 };
const run = (c: Choice, over = {}) => simpleResult(data, distributionFor(data, c, null)!, { ...input, ...over });

describe('simple calculator', () => {
  it("today's division changes nothing this year", () => {
    const r = simpleResult(data, data.today, input);
    expect(r.yearly).toBeCloseTo(0, 2);
  });

  it('one year worked equals the yearly difference', () => {
    const r = run('1963', { years: 1 });
    expect(r.total).toBeCloseTo(r.yearly, 2);
    expect(r.byYear).toHaveLength(1);
  });

  it('adds up every year worked', () => {
    const r = run('1963');
    expect(r.byYear).toHaveLength(20);
    expect(r.firstYear).toBe(data.year - 19);
    expect(r.byYear.at(-1)!.total).toBeCloseTo(r.total, 6);
  });

  it('with no climb it is the plain career sum at one place in line', () => {
    const r = run('1963', { climb: 0, saveRate: 1, realReturn: 0 });
    const c = career(r.percentile, r.firstYear, data.shapes, shapeOf(distributionFor(data, '1963', null)!));
    const back = r.yearly / c.byYear.at(-1)!.difference;
    expect(r.total).toBeCloseTo(c.total * back, 4);
  });

  it('a climb changes past years but not this year', () => {
    const flat = run('1963', { income: 100000, climb: 0 }), up = run('1963', { income: 100000 });
    expect(TYPICAL_CLIMB).toBe(0.01);
    expect(up.yearly).toBe(flat.yearly);
    expect(up.total).toBeGreaterThan(flat.total);
    expect(run('1963', { years: 50 }).byYear).toHaveLength(50);
  });

  it('counts who gains and who loses', () => {
    expect(whoGains(data.today, data.today)).toEqual({ more: 0, less: 0 });
    const g = whoGains(data.today, distributionFor(data, 'equal', null)!);
    expect(g.more).toBeGreaterThan(0.5);
    expect(g.more + g.less).toBeGreaterThan(0.99);
  });

  it('the sign of wealth does not depend on the savings slider', () => {
    const r = run('1963', { income: 900000, saveRate: 0 });
    expect(Math.abs(r.wealth)).toBe(0);
    expect(r.wealthIfAll).toBeLessThan(0);
  });

  it('saving everything with no return equals the extra income', () => {
    const r = run('1963', { saveRate: 1, realReturn: 0 });
    expect(r.wealth).toBeCloseTo(r.total, 4);
  });

  it('equality gives everyone the same income, whatever they earn now', () => {
    expect(run('equal').newIncome).toBeCloseTo(run('equal', { income: 400000 }).newIncome, 2);
    expect(run('equal', { income: 400000 }).yearly).toBeLessThan(0);
  });

  it('a couple on twice the income doubles one person', () => {
    const one = run('SE'), two = run('SE', { income: 100000, couple: true });
    expect(two.percentile).toBeCloseTo(one.percentile, 9);
    expect(two.yearly).toBeCloseTo(2 * one.yearly, 4);
  });

  it('custom shares equal to 1963 land near the 1963 result', () => {
    const d = distributionFor(data, 'custom', fifthShares(distributionFor(data, '1963', null)!))!;
    const r = simpleResult(data, d, input);
    expect(Math.abs(r.newIncome / run('1963').newIncome - 1)).toBeLessThan(0.05);
  });
});
