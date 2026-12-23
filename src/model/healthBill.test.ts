import { describe, expect, it } from 'vitest';
import { AVERAGE, BUNDLES, COUNTRIES, FIRST_PAY, GAINS, INVESTMENTS_LEFT, NATION, PEER_SHARE, STUDIES, US_SHARE } from '../data/healthcare';
import { COVERAGE, PAY_ONLY, SYSTEMS, brings, changeFor, direct, gap, marketplacePremium, nation, owed, payCharge, planPremium, savings, today, typical, under, withPay } from './healthBill';

const job = typical('job', 'family');

describe('health bill', () => {
  it('shows the full cost, whoever pays it', () => {
    expect(today(typical('average', 'one')).total).toBe(16667);
    expect(today(typical('average', 'family')).total).toBe(16667 * 4);
    expect(today(job).total).toBe(28303 + 2 * 1717);
    expect(today(typical('own', 'one')).total).toBe(7500 + 1717);
    expect(today(typical('medicaid', 'family')).total).toBe(2 * 8685 + 2 * 4683);
    expect(today(typical('medicare', 'one')).total).toBe(18650 + 6459 - 2435);
  });
  it('the marketplace tax credit changes who pays, not the full cost', () => {
    const own = typical('own', 'family');
    // $90,000 for four is 2.8 times the poverty line, where people pay 9.35% of income.
    expect(own.you).toBeCloseTo(0.0935 * 90000, -1);
    for (const pay of [20000, 60000, 128000, 129000, 300000]) expect(today(withPay(own, pay)).total).toBe(today(own).total);
    expect(marketplacePremium('family', 129000)).toBe(AVERAGE.benchmark.family);
    expect(marketplacePremium('one', 62600)).toBeLessThan(AVERAGE.benchmark.one);
  });
  it('raises exactly what the country stops paying', () => {
    expect(payCharge('free', 0) * NATION.wages).toBeCloseTo(1766 - 100 + 588.4 + 171.5, 6);
    const plans = payCharge('plans', 0.1) * NATION.wages + planPremium(0.1) * NATION.otherAdults;
    expect(plans).toBeCloseTo(1766 - 100 + 588.4 / 2 + 569.9, 6);
  });
  it('raises the same money wherever the line on pay is drawn', () => {
    FIRST_PAY.forEach((share, i) => expect(payCharge('free', 0, { ...PAY_ONLY, skip: i * 5000 }) * NATION.wages * (1 - share)).toBeCloseTo(payCharge('free', 0) * NATION.wages, 6));
    expect(under('free', job, 0, { ...PAY_ONLY, skip: 50000 }).levy).toBe(0);
    expect(FIRST_PAY).toHaveLength(21);
  });
  it('raises the same money when investment income is taxed too, however much the wealthy pay', () => {
    expect(INVESTMENTS_LEFT).toHaveLength(FIRST_PAY.length);
    const need = 1766 - 100 + 588.4 + 171.5;
    FIRST_PAY.forEach((_, i) => {
      const pay = payCharge('free', 0, { ...PAY_ONLY, skip: i * 5000 });
      for (const wealthy of ['none', 'some', 'lot'] as const) {
        const tax = { skip: i * 5000, invest: true, wealthy }, rate = payCharge('free', 0, tax);
        expect(brings(rate, tax)).toBeCloseTo(need, 5);
        expect(rate).toBeLessThan(pay);
      }
    });
  });
  it('counts people selling less: gains bring in the most at the peak total rate', () => {
    const only = (rate: number) => brings(rate, { ...PAY_ONLY, invest: true }) - brings(rate, PAY_ONLY) - rate * (NATION.investments - GAINS.total);
    const peak = GAINS.peak - GAINS.topRate;
    expect(only(0)).toBeCloseTo(0, 6);
    expect(only(peak)).toBeGreaterThan(only(peak - 0.05));
    expect(only(peak)).toBeGreaterThan(only(peak + 0.05));
    expect(only(0.1)).toBeLessThan(0.1 * GAINS.total);
  });
  it('takes less from everyone else as the wealthy pay more', () => {
    const at = (wealthy: 'none' | 'some' | 'lot') => payCharge('free', 0, { skip: 30000, invest: true, wealthy });
    expect(at('some')).toBeLessThan(at('none'));
    expect(at('lot')).toBeLessThan(at('some'));
    for (const b of Object.values(BUNDLES)) expect(Math.abs(b.parts.reduce((t, [, bn]) => t + bn, 0) - b.raises)).toBeLessThan(3);
    expect(owed(0.2, 100000, 50000, 1, { skip: 30000, invest: true, wealthy: 'some' })).toBeCloseTo(0.2 * 120000, 6);
  });
  it('for the average American, savings are the change in the national total', () => {
    for (const s of ['plans', 'copays', 'free'] as const) for (const d of [-0.13, 0, 0.206]) {
      const h = typical('average', 'one');
      expect(Math.abs(direct(today(h)) - direct(under(s, h, d)) + d * 16667)).toBeLessThan(10);
    }
  });
  it('fixing what we have saves nothing on average unless prices fall', () => {
    expect(under('fix', job, 0).total).toBeCloseTo(today(job).total, 6);
    expect(under('fix', job, -0.1).total).toBeCloseTo(today(job).total * 0.9, 6);
  });
  it('higher earners pay more under a charge on pay', () => {
    expect(direct(under('free', job, 0))).toBeLessThan(direct(today(job)));
    expect(direct(under('free', { ...job, pay: 250000 }, 0))).toBeGreaterThan(direct(today(job)));
  });
  it('is never negative, and covers at least the full cost', () => {
    for (const c of COVERAGE) for (const z of ['one', 'family'] as const) for (const s of SYSTEMS) for (const d of [-0.13, 0.038, 0.206]) for (const k of [0, 30000, 100000]) {
      const b = under(s, typical(c, z), d, { skip: k, invest: true, wealthy: 'lot' });
      expect(Math.min(b.premium, b.levy, b.atCare, b.others)).toBeGreaterThanOrEqual(0);
      expect(direct(b) + b.others).toBeGreaterThanOrEqual(b.total - 1e-6);
    }
  });
  it('shows the middle of the range the studies found', () => {
    expect(changeFor('free', 'studies')).toEqual({ low: expect.closeTo(-0.197, 6), mid: expect.closeTo(0.0045, 6), high: expect.closeTo(0.206, 6), shared: false });
    expect(changeFor('free', 'rand')).toEqual({ low: expect.closeTo(0.018, 6), mid: expect.closeTo(0.058, 6), high: expect.closeTo(0.098, 6), shared: false });
    for (const s of STUDIES) expect(nation('free', s.id).best).toBeCloseTo((s.low / 100) * NATION.health, 6);
    expect(changeFor('plans', 'umass')).toEqual(changeFor('plans', 'studies'));
    for (const sys of SYSTEMS) for (const c of ['match', 'studies'] as const) {
      const s = savings(sys, job, c);
      expect(s.saved).toBeCloseTo((s.best + s.worst) / 2, 6);
    }
  });
  it('agrees with the country comparison when costs match those countries', () => {
    const by = (name: string) => gap(COUNTRIES.find((c) => c.name === name)!, 'one');
    const plans = nation('plans', 'match');
    expect(plans.best).toBeCloseTo(-by('Netherlands').nation, 6);
    expect(plans.worst).toBeCloseTo(-by('Switzerland').nation, 6);
    // Per person too, within the small change in population between the two years.
    const s = savings('plans', typical('average', 'one'), 'match');
    expect(Math.abs(s.best - by('Netherlands').here)).toBeLessThan(25);
    expect(nation('fix', 'match')).toEqual(nation('fix', 'studies'));
  });
  it('shares savings evenly, so the parts still add up to the full cost', () => {
    for (const s of ['plans', 'copays', 'free'] as const) {
      const h = typical('average', 'one'), c = changeFor(s, 'match'), b = under(s, h, c.mid, PAY_ONLY, true);
      expect(direct(b) / direct(today(h))).toBeCloseTo(1 + c.mid, 2);
      expect(direct(b) + b.others).toBeCloseTo(b.total, 6);
      expect(payCharge(s, c.low, PAY_ONLY, true)).toBeGreaterThan(0);
    }
  });
  it('shows the gap with other countries per person, per four and nationwide', () => {
    const g = gap(COUNTRIES[0]!, 'one');
    expect(g.here).toBe(14775 - 8436);
    expect(gap(COUNTRIES[0]!, 'family').here).toBe(4 * g.here);
    expect(g.nation).toBeCloseTo(g.us - g.them, 6);
    expect(g.nation).toBeCloseTo(2162, 0);
  });
  it('the national change matches the change for the average person', () => {
    for (const s of SYSTEMS) for (const c of ['match', 'studies'] as const) {
      const n = nation(s, c), avg = typical('average', 'one');
      expect(n.total - n.change).toBeCloseTo(NATION.health, 6);
      expect(savings(s, avg, c).bill.total / today(avg).total).toBeCloseTo(n.total / NATION.health, 6);
    }
  });
  it('has a full history series', () => {
    expect(US_SHARE).toHaveLength(55);
    expect(PEER_SHARE).toHaveLength(55);
  });
});
