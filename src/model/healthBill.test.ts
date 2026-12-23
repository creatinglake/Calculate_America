import { describe, expect, it } from 'vitest';
import { AVERAGE, BUNDLES, COUNTRIES, FIRST_PAY, GAINS, INVESTMENTS_LEFT, NATION, PEER_SHARE, US_SHARE } from '../data/healthcare';
import { brings, equalShare, example, gap, halfway, NEEDED, SAVED, taxRate, type Tax } from './healthBill';

const WEALTHY = ['none', 'some', 'lot'] as const;

describe('health bill', () => {
  it('shows the full cost, whoever pays it', () => {
    for (const [size, n] of [['one', 1], ['family', 4]] as const) {
      const s = equalShare(size);
      expect(s.total).toBe(16667 * n);
      expect(s.premiums + s.atCare + s.others).toBe(s.total);
    }
  });
  it('shows the gap with other countries per person, per four and nationwide', () => {
    const g = gap(COUNTRIES[0]!, 'one');
    expect(g.here).toBe(14775 - 8436);
    expect(gap(COUNTRIES[0]!, 'family').here).toBe(4 * g.here);
    expect(g.nation).toBeCloseTo(g.us - g.them, 6);
  });
  it('the goal is half the average gap with the six countries', () => {
    const average = COUNTRIES.reduce((t, c) => t + gap(c, 'family').here, 0) / COUNTRIES.length;
    const h = halfway('family');
    expect(h.saved).toBeCloseTo(average / 2, 6);
    expect(h.now - h.after).toBeCloseTo(h.saved, 6);
    expect(halfway('family', ['Canada', 'United Kingdom']).saved).toBeCloseTo((4 * (14775 - (7301 + 6747) / 2)) / 2, 6);
    expect(halfway('one').saved * 4).toBeCloseTo(h.saved, 6);
    // The same share of spending per person and for the country, though the years differ slightly.
    expect(Math.abs(h.saved / h.now - SAVED)).toBeLessThan(0.001);
  });
  it('raises exactly what is needed, whatever is skipped and however much the wealthy pay', () => {
    expect(NEEDED).toBeCloseTo((1766 - 100 + 588.4 + 171.5) * (1 - SAVED), 6);
    expect(INVESTMENTS_LEFT).toHaveLength(FIRST_PAY.length);
    expect(FIRST_PAY).toHaveLength(21);
    for (const wealthy of WEALTHY) {
      let last = 0;
      FIRST_PAY.forEach((_, i) => {
        const tax: Tax = { skip: i * 5000, wealthy }, rate = taxRate(tax);
        expect(brings(rate, tax)).toBeCloseTo(NEEDED, 5);
        expect(rate).toBeGreaterThan(last);
        expect(rate).toBeLessThan(1);
        last = rate;
      });
    }
  });
  it('takes less from everyone else as the wealthy pay more', () => {
    const [none, some, lot] = WEALTHY.map((wealthy) => taxRate({ skip: 30000, wealthy }));
    expect(some).toBeLessThan(none!);
    expect(lot).toBeLessThan(some!);
    for (const b of Object.values(BUNDLES)) expect(Math.abs(b.parts.reduce((t, [, bn]) => t + bn, 0) - b.raises)).toBeLessThan(3);
  });
  it('counts people selling less: gains bring in the most at the peak total rate', () => {
    const only = (rate: number) => brings(rate, { skip: 0, wealthy: 'none' }) - rate * (NATION.wages + NATION.investments - GAINS.total);
    const peak = GAINS.peak - GAINS.topRate;
    expect(only(0)).toBeCloseTo(0, 6);
    expect(only(peak)).toBeGreaterThan(only(peak - 0.05));
    expect(only(peak)).toBeGreaterThan(only(peak + 0.05));
  });
  it('compares the tax with everything a household and its employer pay now', () => {
    const tax: Tax = { skip: 30000, wealthy: 'some' }, rate = taxRate(tax), f = example('family', tax);
    expect(f.now).toBe(28303 + 2 * AVERAGE.atCare);
    expect(f.tax).toBeCloseTo((f.pay - 60000) * rate, 6);
    expect((f.even - 60000) * rate).toBeCloseTo(f.now, 6);
    expect(example('one', { skip: 100000, wealthy: 'some' }).tax).toBe(0);
  });
  it('has a full history series', () => {
    expect(US_SHARE).toHaveLength(55);
    expect(PEER_SHARE).toHaveLength(55);
  });
});
