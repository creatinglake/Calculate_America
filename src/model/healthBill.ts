/**
 * What healthcare costs the country, and what people would pay if we got halfway
 * to what other wealthy countries spend.
 *
 * The full cost always counts everyone's part: families, employers and taxpayers.
 * Medicare for All has to raise what families and employers pay now for private
 * insurance and care, less the savings. It raises that as one tax on income from
 * work and investments, above the first part each person earns, plus any extra
 * taxes on the wealthy. Taxes that already pay for healthcare keep doing so.
 */
import { AVERAGE, BUNDLES, COUNTRIES, FIRST_PAY, GAINS, INVESTMENTS_LEFT, NATION, PEOPLE_2024, US, type Country, type Wealthy } from '../data/healthcare';

export type Size = 'one' | 'family';
export const PEOPLE: Record<Size, number> = { one: 1, family: 4 };
/** A family of 4 is two adults, who both work and earn the same, and two children. */
export const ADULTS: Record<Size, number> = { one: 1, family: 2 };

/** An equal share of all US health spending, and who pays it. */
export function equalShare(size: Size) {
  const n = PEOPLE[size], total = AVERAGE.person * n, atCare = AVERAGE.atCare * n;
  const premiums = Math.round((NATION.privateInsurance + NATION.medicarePremiums - NATION.taxCredits) / NATION.people) * n;
  return { total, premiums, atCare, others: total - premiums - atCare };
}

/** How much less we'd spend at another country's rate: for one person or four, and for everyone, in billions. */
export function gap(country: Pick<Country, 'spend'>, size: Size) {
  const each = US.spend - country.spend;
  return { here: each * PEOPLE[size], nation: each * PEOPLE_2024, us: US.spend * PEOPLE_2024, them: country.spend * PEOPLE_2024 };
}

/** The goal: close half the gap with the average of the six countries, or of just the ones named. */
export function halfway(size: Size, names: readonly string[] = COUNTRIES.map((c) => c.name)) {
  const models = COUNTRIES.filter((c) => names.includes(c.name));
  const g = gap({ spend: models.reduce((t, c) => t + c.spend, 0) / models.length }, size), saved = g.here / 2, now = equalShare(size).total;
  return { now, saved, after: now - saved, nation: g.nation / 2 };
}
/** The goal as a share of all US health spending. */
export const SAVED = halfway('one').nation / NATION.health;

/** What Medicare for All with no copays has to raise, in billions. Savings are shared evenly by families, employers and taxpayers. */
export const NEEDED = (NATION.privateInsurance - NATION.taxCredits + NATION.outOfPocket + NATION.medicarePremiums) * (1 - SAVED);

/** How the new tax works: income each person keeps free of it, and how much more the wealthy pay in other taxes. */
export interface Tax { skip: number; wealthy: Wealthy }

/**
 * New money from taxing gains `rate` more, on top of `now`. People sell less as the
 * total rate goes up, which also loses some of the tax they already pay.
 */
const fromGains = (base: number, now: number, rate: number, peak: number) => base * ((now + rate) * Math.exp(-rate / peak) - now);

/** What the new tax brings in at a given rate, plus the taxes on the wealthy, in billions. */
export function brings(rate: number, { skip, wealthy }: Tax): number {
  const i = skip / 5000, left = INVESTMENTS_LEFT[i]!, bundle = wealthy === 'none' ? undefined : BUNDLES[wealthy];
  const now = bundle?.gains ?? GAINS.topRate, peak = bundle ? GAINS.peakAtDeath : GAINS.peak;
  // The bundle's own total already counts the sales it puts off. That leaves fewer gains here.
  const gains = GAINS.total * left * Math.exp(-(now - GAINS.topRate) / peak);
  return NATION.wages * (1 - FIRST_PAY[i]!) * rate + (bundle?.raises ?? 0)
    + (NATION.investments - GAINS.total) * left * rate + fromGains(gains, now, rate, peak);
}

/** The tax rate on income above the first `skip` dollars each person earns. `skip` goes from 0 to 100,000 in steps of 5,000. */
export function taxRate(tax: Tax): number {
  let low = 0, high = 2;
  for (let n = 0; n < 50; n++) { const mid = (low + high) / 2; if (brings(mid, tax) < NEEDED) low = mid; else high = mid; }
  return high;
}

/** An example household with average job insurance: its pay, what it and its employer pay now, and the new tax instead. */
export const EXAMPLE_PAY: Record<Size, number> = { one: 75000, family: 150000 };
export function example(size: Size, tax: Tax) {
  const rate = taxRate(tax), pay = EXAMPLE_PAY[size], free = tax.skip * ADULTS[size];
  const now = AVERAGE.job[size].all + AVERAGE.atCare * ADULTS[size];
  return { pay, now, tax: Math.max(0, pay - free) * rate, even: free + now / rate };
}
