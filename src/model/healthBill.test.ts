import { describe, expect, it } from 'vitest';
import { NATION, PEER_SHARE, US_SHARE } from '../data/healthcare';
import { COVERAGE, SYSTEMS, payCharge, planPremium, savings, studyRange, today, typical, under } from './healthBill';

const job = typical('job', 'family');

describe('health bill', () => {
  it('starts from the KFF averages', () => {
    expect(job.you + job.employer).toBe(28303);
    expect(today(job).total).toBe(28303 + 2 * 1717);
    expect(today(typical('medicare', 'one')).total).toBe(6459);
  });
  it('raises exactly what the country stops paying', () => {
    expect(payCharge('free', 0) * NATION.wages).toBeCloseTo(1766 + 588.4 + 171.5, 6);
    const plans = payCharge('plans', 0.1) * NATION.wages + planPremium(0.1) * NATION.otherAdults;
    expect(plans).toBeCloseTo(1766 + 588.4 / 2 + 569.9, 6);
  });
  it('lands near the charge other studies found', () => {
    // Heritage found 21.2% of wages (2019). Ours is 19.4% with no change in the total and 23.8% if it rises 10%.
    expect(payCharge('free', 0)).toBeCloseTo(0.194, 3);
    expect(payCharge('free', 0.1)).toBeGreaterThan(0.212);
  });
  it('costs more when the country spends more', () => {
    for (const s of SYSTEMS) expect(under(s, job, 0.1).total).toBeGreaterThan(under(s, job, -0.1).total);
  });
  it('fixing what we have saves nothing on average unless prices fall', () => {
    expect(under('fix', job, 0).total).toBeCloseTo(today(job).total, 6);
    expect(under('fix', job, -0.1).total).toBeCloseTo(today(job).total * 0.9, 6);
  });
  it('higher earners pay more under a charge on pay', () => {
    expect(under('free', { ...job, pay: 100000 }, 0).total).toBeLessThan(today(job).total);
    expect(under('free', { ...job, pay: 250000 }, 0).total).toBeGreaterThan(today(job).total);
  });
  it('can skip the first $30,000 each worker earns and still raise the same money', () => {
    expect(payCharge('free', 0, true) * NATION.wages * (1 - NATION.firstShare)).toBeCloseTo(payCharge('free', 0) * NATION.wages, 6);
    expect(under('free', typical('medicaid', 'family'), 0, true).levy).toBe(0);
  });
  it('adds up and is never negative', () => {
    for (const c of COVERAGE) for (const z of ['one', 'family'] as const) for (const s of SYSTEMS) for (const d of [-0.1, 0, 0.2]) {
      const b = under(s, typical(c, z), d);
      expect(b.total).toBeCloseTo(b.premium + b.levy + b.atCare, 6);
      expect(Math.min(b.premium, b.levy, b.atCare)).toBeGreaterThanOrEqual(0);
    }
  });
  it('shows the middle of the range the studies found', () => {
    expect(studyRange('free')).toEqual({ low: -0.13, mid: expect.closeTo(0.038, 6), high: expect.closeTo(0.206, 6) });
    for (const sys of SYSTEMS) {
      const s = savings(sys, job);
      expect(s.saved).toBeCloseTo((s.best + s.worst) / 2, 6);
      expect(s.saved).toBeCloseTo(today(job).total - s.bill.total, 6);
    }
  });
  it('has a full history series', () => {
    expect(US_SHARE).toHaveLength(55);
    expect(PEER_SHARE).toHaveLength(55);
  });
});
