/**
 * What a household's healthcare costs in a year, and who pays for it, today and
 * under other systems.
 *
 * The full cost always counts everyone's part: the household's, the employer's
 * and the taxpayers'. A new system has to raise what families and employers pay
 * now for private insurance and at the doctor, plus or minus any change in the
 * country's total. Medicare for All raises it as one tax on pay, and on investment
 * income if you choose, on every dollar or only above the first part each person earns. Taxes that already pay
 * for healthcare keep doing so.
 */
import { AVERAGE, BUNDLES, COUNTRIES, CREDIT, FIRST_PAY, FIX_RANGE, GAINS, INVESTMENTS_LEFT, NATION, PEOPLE_2024, PLANS_RANGE, STUDIES, US, type Country, type Wealthy } from '../data/healthcare';

export const COVERAGE = ['average', 'job', 'own', 'medicare', 'medicaid', 'none'] as const;
export type Coverage = (typeof COVERAGE)[number];
export type Size = 'one' | 'family';
/** `others` is what taxpayers (or, for the uninsured, hospitals and charities too) pay for this household's care. */
export interface Household { coverage: Coverage; size: Size; pay: number; invest: number; you: number; employer: number; others: number; atCare: number }

/** A family of 4 is two adults, who both work, and two children. On Medicare, "family" is a couple. */
export const ADULTS: Record<Size, number> = { one: 1, family: 2 };

/** What a household pays toward a marketplace plan after the tax credit. */
export function marketplacePremium(size: Size, pay: number): number {
  const level = pay / CREDIT.poverty[size], full = AVERAGE.benchmark[size];
  const step = CREDIT.steps.find(([from, to]) => level >= from && level < to);
  if (!step) return full;
  const [from, to, low, high] = step;
  return Math.min(full, Math.round((pay * (low + ((high - low) * (level - from)) / (to - from))) / 100));
}

/** A typical household, from national averages. */
export function typical(coverage: Coverage, size: Size): Household {
  const n = ADULTS[size], one = size === 'one', people = one ? 1 : 4;
  const base = { coverage, size, pay: 0, invest: 0, you: 0, employer: 0, others: 0, atCare: AVERAGE.atCare * n };
  switch (coverage) {
    case 'average': {
      const you = Math.round((NATION.privateInsurance + NATION.medicarePremiums - NATION.taxCredits) / NATION.people) * people;
      const atCare = AVERAGE.atCare * people;
      return { ...base, pay: Math.round(NATION.wages / NATION.people) * people, you, atCare, others: AVERAGE.person * people - you - atCare };
    }
    case 'job': return { ...base, pay: one ? 60000 : 100000, you: AVERAGE.job[size].you, employer: AVERAGE.job[size].all - AVERAGE.job[size].you };
    case 'own': return withPay({ ...base, coverage }, one ? 50000 : 90000);
    case 'medicare': return { ...base, you: AVERAGE.partB * n, atCare: (AVERAGE.medicare.person - AVERAGE.partB) * n, others: (AVERAGE.medicare.program - AVERAGE.partB) * n };
    case 'medicaid': return { ...base, pay: one ? 15000 : 30000, atCare: 0, others: AVERAGE.medicaid.adult * n + (one ? 0 : AVERAGE.medicaid.child * 2) };
    case 'none': return { ...base, pay: one ? 35000 : 50000, atCare: AVERAGE.uninsured.person * people, others: AVERAGE.uninsured.others * people };
  }
}

/** Changing pay also changes the marketplace tax credit. */
export function withPay(h: Household, pay: number): Household {
  if (h.coverage !== 'own') return { ...h, pay };
  const you = marketplacePremium(h.size, pay);
  return { ...h, pay, you, others: AVERAGE.benchmark[h.size] - you };
}

export const SYSTEMS = ['fix', 'plans', 'copays', 'free'] as const;
export type System = (typeof SYSTEMS)[number];
/** Who pays: `premium` is the household and its employer, `levy` is the new tax, `others` is everyone else. */
export interface Bill { premium: number; levy: number; atCare: number; others: number; total: number }

/** How much of today's cost at the doctor people would still pay. */
export const KEPT: Record<System, number> = { fix: 1 / 2, plans: 1 / 2, copays: 1 / 3, free: 0 };
/** Once covered, uninsured people use about twice as much care (KFF: $4,876 a year against $2,443). */
const NEWLY_COVERED = 2;

/** The household's and employer's own part. */
export const direct = (b: Bill) => b.premium + b.levy + b.atCare;

export function today(h: Household): Bill {
  const premium = h.you + h.employer;
  return { premium, levy: 0, atCare: h.atCare, others: h.others, total: premium + h.atCare + h.others };
}

/**
 * How far total spending changes. `match` brings it down to what the countries each
 * option is modeled on spend. A study's id uses what that study found for the US, and
 * `studies` uses all of them. The first two options have their own studies.
 */
export type Scenario = string;
/** `low` is the biggest saving. `shared` means every payer's part changes by the same share. */
export interface Change { low: number; mid: number; high: number; shared: boolean }

const MODELS: Partial<Record<System, readonly string[]>> = {
  plans: ['Netherlands', 'Switzerland'], copays: COUNTRIES.map((c) => c.name), free: ['Canada', 'United Kingdom'],
};

export function changeFor(system: System, scenario: Scenario): Change {
  const models = scenario === 'match' ? MODELS[system] : undefined;
  // The same dollar gap the country comparison shows, as a share of all spending.
  const all = models ? COUNTRIES.filter((c) => models.includes(c.name)).map((c) => -gap(c, 'one').nation / NATION.health)
    : system === 'fix' ? FIX_RANGE : system === 'plans' ? PLANS_RANGE
    : STUDIES.filter((s) => scenario === 'studies' || s.id === scenario).flatMap((s) => [s.low / 100, (s.high ?? s.low) / 100]);
  const low = Math.min(...all), high = Math.max(...all);
  return { low, mid: (low + high) / 2, high, shared: models !== undefined };
}

/** Money the new tax has to raise, in billions. */
function raised(system: System, change: number, shared: boolean): number {
  if (system === 'fix') return 0;
  const insurance = NATION.privateInsurance - NATION.taxCredits;
  const base = insurance + (1 - KEPT[system]) * NATION.outOfPocket + (system === 'plans' ? 0 : NATION.medicarePremiums);
  const all = shared ? base * (1 + change) : base + change * NATION.health;
  return system === 'plans' ? all / 2 : all;
}

/** How the new tax works: income each person keeps free of it, whether it covers investments, and how much more the wealthy pay in other taxes. */
export interface Tax { skip: number; invest: boolean; wealthy: Wealthy }
export const PAY_ONLY: Tax = { skip: 0, invest: false, wealthy: 'none' };

/**
 * New money from taxing gains `rate` more, on top of `now`. People sell less as the
 * total rate goes up, which also loses some of the tax they already pay.
 */
const fromGains = (base: number, now: number, rate: number, peak: number) => base * ((now + rate) * Math.exp(-rate / peak) - now);

/** What the new tax brings in at a given rate, plus the taxes on the wealthy, in billions. */
export function brings(rate: number, { skip, invest, wealthy }: Tax): number {
  const i = skip / 5000, bundle = wealthy === 'none' ? undefined : BUNDLES[wealthy];
  const pay = NATION.wages * (1 - FIRST_PAY[i]!) * rate + (bundle?.raises ?? 0);
  if (!invest) return pay;
  const left = INVESTMENTS_LEFT[i]!, now = bundle?.gains ?? GAINS.topRate, peak = bundle ? GAINS.peakAtDeath : GAINS.peak;
  // The bundle's own total already counts the sales it puts off. That leaves fewer gains here.
  const gains = GAINS.total * left * Math.exp(-(now - GAINS.topRate) / peak);
  return pay + (NATION.investments - GAINS.total) * left * rate + fromGains(gains, now, rate, peak);
}

/** The tax rate on income above the first `skip` dollars each person earns. `skip` goes from 0 to 100,000 in steps of 5,000. */
export function payCharge(system: System, change: number, tax: Tax = PAY_ONLY, shared = false): number {
  const need = raised(system, change, shared);
  let low = 0, high = 4;
  for (let n = 0; n < 50; n++) { const mid = (low + high) / 2; if (brings(mid, tax) < need) low = mid; else high = mid; }
  return high;
}

/** What one household owes in the new tax, on everything above what it skips. */
export function owed(rate: number, pay: number, invested: number, adults: number, { skip, invest }: Tax): number {
  return Math.max(0, pay + (invest ? invested : 0) - skip * adults) * rate;
}

/** The other half under "everyone gets a private plan": the same premium for every adult not on Medicare or Medicaid. */
export const planPremium = (change: number, shared = false) => raised('plans', change, shared) / NATION.otherAdults;

export function under(system: System, h: Household, change: number, tax: Tax = PAY_ONLY, shared = false): Bill {
  const now = today(h), publicPlan = h.coverage === 'medicare' || h.coverage === 'medicaid';
  if (system === 'fix') {
    if (publicPlan || h.coverage === 'none') return now;
    // A lower yearly limit moves cost from the doctor's office into the premium. Only lower prices cut the total.
    const atCare = now.atCare * KEPT.fix;
    return { premium: direct(now) * (1 + change) - atCare, levy: 0, atCare, others: now.others * (1 + change), total: now.total * (1 + change) };
  }
  const total = now.total * (1 + change) * (h.coverage === 'none' ? NEWLY_COVERED : 1), fall = shared ? 1 + change : 1;
  let premium = 0, atCare = now.atCare * KEPT[system] * fall;
  let levy = owed(payCharge(system, change, tax, shared), h.pay, h.invest, ADULTS[h.size], tax);
  if (h.coverage === 'average') {
    // The average person pays the average share, wherever the line is drawn.
    const people = h.size === 'one' ? 1 : 4;
    levy = (raised(system, change, shared) / NATION.people) * people;
    if (system === 'plans') premium = levy + (NATION.medicarePremiums / NATION.people) * people * fall;
  } else if (system === 'plans') {
    if (publicPlan) { premium = h.you * fall; atCare = h.atCare * fall; } else premium = planPremium(change, shared) * ADULTS[h.size];
  }
  const own = premium + levy + atCare;
  return { premium, levy, atCare, others: Math.max(0, total - own), total };
}

/** What the whole country would spend a year, in billions: the middle of the range, with the ends as changes from today. */
export function nation(system: System, scenario: Scenario) {
  const r = changeFor(system, scenario);
  return { total: NATION.health * (1 + r.mid), change: NATION.health * r.mid, best: NATION.health * r.low, worst: NATION.health * r.high };
}

/** How much less we'd spend at another country's rate: for one person or four, and for everyone, in billions. */
export function gap(country: Country, size: Size) {
  const each = US.spend - country.spend;
  return { here: each * (size === 'one' ? 1 : 4), nation: each * PEOPLE_2024, us: US.spend * PEOPLE_2024, them: country.spend * PEOPLE_2024 };
}

/**
 * What would be saved a year: the middle of the range, with the best and worst ends.
 * For everyone in the US that's the full cost. For a household it's what it and its employer pay.
 */
export function savings(system: System, h: Household, scenario: Scenario, tax: Tax = PAY_ONLY) {
  const r = changeFor(system, scenario), cost = h.coverage === 'average' ? (b: Bill) => b.total : direct;
  const at = (change: number) => under(system, h, change, tax, r.shared);
  const saved = (change: number) => cost(today(h)) - cost(at(change));
  return { bill: at(r.mid), saved: saved(r.mid), best: saved(r.low), worst: saved(r.high) };
}
