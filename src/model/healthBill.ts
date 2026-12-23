/**
 * What a household pays for healthcare in a year, today and under other systems.
 *
 * It is a deliberately simple picture. Each new system has to raise what families
 * and employers pay now for private insurance and at the doctor, plus or minus
 * any change in the country's total. Medicare for All raises it as one
 * charge on pay, either on every dollar or only above the first $30,000 each worker earns. Taxes that already pay for Medicare and Medicaid stay the same.
 */
import { AVERAGE, FIX_RANGE, NATION, STUDIES } from '../data/healthcare';

export const COVERAGE = ['job', 'own', 'medicare', 'medicaid', 'none'] as const;
export type Coverage = (typeof COVERAGE)[number];
export type Size = 'one' | 'family';
export interface Household { coverage: Coverage; size: Size; pay: number; you: number; employer: number; atCare: number }

/** "My family" means two adults and two children. */
export const PEOPLE: Record<Size, number> = { one: 1, family: 4 };
export const ADULTS: Record<Size, number> = { one: 1, family: 2 };

/** A typical household, from national averages. */
export function typical(coverage: Coverage, size: Size): Household {
  const adults = ADULTS[size];
  const job = AVERAGE.job[size];
  const pay = { job: size === 'one' ? 60000 : 100000, own: size === 'one' ? 50000 : 90000, medicare: 0, medicaid: size === 'one' ? 15000 : 30000, none: size === 'one' ? 35000 : 50000 }[coverage];
  const you = { job: job.you, own: AVERAGE.ownPremium * PEOPLE[size], medicare: Math.round(AVERAGE.partB) * adults, medicaid: 0, none: 0 }[coverage];
  const atCare = { job: AVERAGE.atCare, own: AVERAGE.atCare, medicare: AVERAGE.medicare - Math.round(AVERAGE.partB), medicaid: 0, none: AVERAGE.atCare }[coverage] * adults;
  return { coverage, size, pay, you, employer: coverage === 'job' ? job.all - job.you : 0, atCare };
}

export const SYSTEMS = ['fix', 'plans', 'copays', 'free'] as const;
export type System = (typeof SYSTEMS)[number];
/** Pay each worker keeps free of the charge when it skips the first part. "My family" counts two workers. */
export const SKIPPED = 30000;
export interface Bill { premium: number; levy: number; atCare: number; total: number }

/** How much of today's cost at the doctor people would still pay. */
export const KEPT: Record<System, number> = { fix: 1 / 2, plans: 1 / 2, copays: 1 / 3, free: 0 };

const bill = (premium: number, levy: number, atCare: number): Bill => ({ premium, levy, atCare, total: premium + levy + atCare });

/** The charge on pay a system needs, as a share of all wages. `change` is the change in total US health spending. */
export function payCharge(system: System, change: number, skip = false): number {
  if (system === 'fix') return 0;
  const atDoctor = (1 - KEPT[system]) * NATION.outOfPocket + change * NATION.health;
  const raised = system === 'plans' ? (NATION.privateInsurance + atDoctor) / 2 : NATION.privateInsurance + NATION.medicarePremiums + atDoctor;
  return raised / (NATION.wages * (skip ? 1 - NATION.firstShare : 1));
}

/** The other half under "everyone gets a private plan": the same premium for every adult not on Medicare or Medicaid. */
export function planPremium(change: number): number {
  return (payCharge('plans', change) * NATION.wages) / NATION.otherAdults;
}

export function today(h: Household): Bill {
  return bill(h.you + h.employer, 0, h.atCare);
}

export function under(system: System, h: Household, change: number, skip = false): Bill {
  const publicPlan = h.coverage === 'medicare' || h.coverage === 'medicaid';
  const charged = skip ? Math.max(0, h.pay - SKIPPED * ADULTS[h.size]) : h.pay;
  const levy = charged * payCharge(system, change, skip);
  if (system === 'fix') {
    if (publicPlan || h.coverage === 'none') return today(h);
    // A lower yearly limit moves cost from the doctor's office into the premium. Only lower prices cut the total.
    const now = today(h), atCare = now.atCare * KEPT.fix;
    return bill(now.total * (1 + change) - atCare, 0, atCare);
  }
  if (system === 'plans') {
    return publicPlan ? bill(h.you, levy, h.atCare) : bill(planPremium(change) * ADULTS[h.size], levy, h.atCare * KEPT.plans);
  }
  return bill(0, levy, h.atCare * KEPT[system]);
}

const found = STUDIES.flatMap((s) => [s.low, s.high ?? s.low]);
/** The lowest and highest change in total spending that studies found, and the middle. Studies of Medicare for All also stand in for private plans. */
export function studyRange(system: System): { low: number; mid: number; high: number } {
  const [low, high] = system === 'fix' ? FIX_RANGE : [Math.min(...found) / 100, Math.max(...found) / 100];
  return { low, mid: (low + high) / 2, high };
}

/** What a household would save a year: the middle of the studies' range, with the best and worst ends. */
export function savings(system: System, h: Household, skip = false) {
  const r = studyRange(system), now = today(h).total;
  const saved = (change: number) => now - under(system, h, change, skip).total;
  return { bill: under(system, h, r.mid, skip), saved: saved(r.mid), best: saved(r.low), worst: saved(r.high) };
}
