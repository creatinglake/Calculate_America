/** Sourced figures for the healthcare tool. Every number here has a link in HEALTH_SOURCES. */

/** National totals for 2025, in billions of dollars (CMS, Medicare Trustees, BEA, Census). */
export const NATION = {
  health: 5699, privateInsurance: 1766, outOfPocket: 588.4, medicarePremiums: 171.5, wages: 12999,
  /** Share of the whole economy, percent (CMS). */
  economy: 18.5,
  /** Interest, dividends and net gains from selling investments, on 2023 tax returns (IRS). Not raised to 2025, since gains swing a lot. */
  investments: 1764,
  /** Tax credits already pay for this much private insurance a year (CBO, 2026, rounded). */
  taxCredits: 100,
  /** Billions of people. */
  people: 0.3419,
} as const;

/** Share of all pay that falls in the first $0, $5,000, $10,000 ... $100,000 each worker earns (Social Security, 2023). */
export const FIRST_PAY = [0, 0.0739, 0.142, 0.2056, 0.2652, 0.321, 0.373, 0.421, 0.4648, 0.5045, 0.5403, 0.5726, 0.6016, 0.6277, 0.6512, 0.6724, 0.6915, 0.7088, 0.7245, 0.7388, 0.7518] as const;

/**
 * Share of investment income left to tax when the first $0, $5,000 ... $100,000 of each adult's income is skipped.
 * Worked out from the IRS table by income group, 2023, on the cautious side: every tax return skips two adults' worth,
 * and what's skipped is spread evenly over pay and investments.
 */
export const INVESTMENTS_LEFT = [1, 0.9535, 0.9138, 0.8815, 0.852, 0.8243, 0.7999, 0.7772, 0.7568, 0.7364, 0.716, 0.6984, 0.6876, 0.6769, 0.6661, 0.6553, 0.6446, 0.6338, 0.623, 0.6122, 0.6015] as const;

/** What happens when gains from selling investments are taxed more. */
export const GAINS = {
  /** Net gains on 2023 tax returns, in billions (IRS), out of NATION.investments. The rest is interest and dividends. */
  total: 946,
  /** Today's top federal rate on long-term gains and most dividends. */
  topRate: 0.238,
  /** The total rate on gains that brings in the most money, before people sell too much less: the middle of 38% to 47% (Agersnap and Zidar, 2021). */
  peak: 0.425,
  /** The same once gains are taxed at death, since holding on no longer avoids the tax. Yale's Budget Lab puts the response at 0.45 instead of 0.6. */
  peakAtDeath: 0.425 * (0.6 / 0.45),
} as const;

/**
 * Bundles of higher taxes on the wealthy, scored as a package with the Yale Budget Lab's tool (October 2026, first
 * decade), after people avoid some of the tax and the pieces overlap. The tool gives $3,490 and $6,883 billion over
 * ten years, or 0.878% and 1.732% of the economy, applied here to a $30.8 trillion economy in 2025.
 * `gains` is the new top rate on gains, with the 3.8% tax that already applies. Parts are the tool's fair split.
 */
export type Wealthy = 'none' | 'some' | 'lot';
export interface Bundle { raises: number; gains: number; parts: readonly (readonly [string, number])[] }
export const BUNDLES: Record<Exclude<Wealthy, 'none'>, Bundle> = {
  some: { raises: 271, gains: 0.318, parts: [
    ['A top income tax rate of 39.6%, up from 37%. It starts at about $640,000 in income for one person.', 32],
    ['A 28% top rate on investment profits and dividends, up from 20%. It starts at about $550,000 in income for one person.', 36],
    ['Taxing investment profits over $1 million that are passed on at death. They mostly escape income tax now.', 34],
    ['An estate tax of 45% on estates over $8.5 million, up from 40% on estates over $15 million.', 15],
    ['A yearly tax of 1% on wealth over $50 million.', 153],
  ] },
  lot: { raises: 534, gains: 0.438, parts: [
    ['A top income tax rate of 50%, up from 37%. It starts at about $640,000 in income for one person.', 151],
    ['A 40% top rate on investment profits and dividends, up from 20%. It starts at about $550,000 in income for one person.', 66],
    ['Taxing investment profits over $1 million that are passed on at death. They mostly escape income tax now.', 41],
    ['An estate tax of 60% on estates over $5 million, up from 40% on estates over $15 million.', 40],
    ['A yearly tax of 2% on wealth over $50 million.', 235],
  ] },
};

/** Average costs for one person or household, a year. */
export const AVERAGE = {
  /** Everyone in the US, 2025 (CMS). */
  person: 16667,
  /** Job insurance, 2026 (KFF). */
  job: { one: { you: 1672, all: 9804 }, family: { you: 7471, all: 28303 } },
  /** Spent at the doctor, hospital or pharmacy, per person, 2025 (CMS). */
  atCare: 1717,
} as const;

/** Health spending as a share of the economy, 1970 to 2024 (OECD, by way of the Peterson-KFF tracker). */
export const HISTORY_START = 1970;
export const US_SHARE = [6.0, 6.2, 6.4, 6.5, 6.9, 7.3, 7.6, 8.0, 8.0, 8.2, 8.0, 8.4, 9.2, 9.4, 9.4, 9.8, 10.0, 10.4, 10.9, 11.4, 11.1, 11.9, 12.4, 12.8, 12.9, 13.1, 13.3, 13.3, 13.5, 13.6, 12.5, 13.2, 14.0, 14.6, 14.6, 14.6, 14.7, 15.0, 15.2, 16.2, 16.2, 16.2, 16.1, 16.0, 16.2, 16.5, 16.8, 16.7, 16.6, 16.7, 18.7, 17.5, 16.7, 16.8, 17.2];
export const PEER_SHARE = [4.9, 5.0, 5.1, 5.2, 5.5, 6.1, 6.2, 6.4, 6.4, 6.4, 6.6, 6.6, 6.8, 6.8, 6.7, 6.8, 6.8, 6.9, 6.8, 6.8, 7.1, 7.3, 7.7, 7.8, 7.9, 7.9, 7.9, 8.0, 8.2, 8.3, 8.3, 8.5, 8.8, 9.0, 9.1, 9.1, 9.0, 9.0, 9.3, 10.0, 9.9, 10.2, 10.4, 10.5, 10.6, 10.7, 10.7, 10.7, 10.7, 10.8, 11.7, 11.8, 11.2, 11.0, 11.2];

export interface Country {
  name: string; how: string; spend: number; life: number; skipped: number; surgery: number | null; limit: string;
}
/** Billions of people in the US in 2024: CMS's $5,278.6 billion divided by its $15,474 a person. */
export const PEOPLE_2024 = 0.3411;

export const US: Country = {
  name: 'United States', how: '', spend: 14775, life: 79.0, skipped: 42, surgery: 39,
  limit: 'Up to $10,600 a person, or $21,200 a family, on top of premiums',
};
export const COUNTRIES: readonly Country[] = [
  { name: 'Netherlands', spend: 8436, life: 81.9, skipped: 11, surgery: 58, how: 'Everyone must have private insurance. Insurers have to accept everyone, and the government sets the rules and helps people pay.', limit: '€385 in 2026 for most care. Seeing your family doctor is free.' },
  { name: 'Germany', spend: 9365, life: 81.2, skipped: 15, surgery: 50, how: 'Most people belong to one of many nonprofit insurance funds. Workers and employers each pay a share of wages.', limit: '2% of household income, or 1% for people with a long-term illness' },
  { name: 'Canada', spend: 7301, life: 82.2, skipped: 22, surgery: null, how: 'Each province runs one public plan, paid for with taxes. Doctors are mostly in private practice.', limit: 'Nothing for doctors and hospitals. Medicine and dental care are often separate.' },
  { name: 'United Kingdom', spend: 6747, life: 81.3, skipped: 13, surgery: 31, how: 'The government pays for care with taxes, and it runs most hospitals itself.', limit: 'Nothing for doctors and hospitals. There are some charges for medicine and dental care.' },
  { name: 'Switzerland', spend: 9963, life: 84.2, skipped: 24, surgery: 44, how: 'Everyone must buy private insurance. The basic plan is nonprofit, and people with lower incomes get help paying.', limit: 'CHF 1,000 in 2026 on the standard plan' },
  { name: 'Japan', spend: 5790, life: 84.1, skipped: 10, surgery: null, how: 'Everyone has public insurance through work or where they live. The government sets one price list for the whole country.', limit: '10% to 30% of each bill, up to a monthly limit based on income' },
];

export const HEALTH_SOURCES = [
  ['Insurance through a job, 2026', 'KFF Employer Health Benefits Survey', 'https://www.kff.org/private-insurance/workers-now-pay-7471-on-average-annually-for-family-health-coverage-up-9-or-621-from-2025-benchmark-employer-health-benefits-survey-finds/'],
  ['Federal help for health insurance, 2026 to 2036', 'Congressional Budget Office', 'https://www.cbo.gov/publication/62539'],
  ['Medicare for All savings, 2026, not yet reviewed by other experts', 'Yale School of Public Health', 'https://ysph.yale.edu/news-article/universal-health-coverage-could-save-one-trillion-dollars-and-114000-lives-every-year/'],
  ['Smaller fixes, 2019', 'Urban Institute and Commonwealth Fund', 'https://datacenter.commonwealthfund.org/sites/default/files/2019-10/Blumberg_comparing_reform_options_building_ACA_single_payer_db.pdf'],
  ['How copays change the care people get', 'RAND Health Insurance Experiment', 'https://www.rand.org/pubs/research_briefs/RB9174.html'],
  ['People without insurance, 2025', 'Census Bureau', 'https://www.census.gov/library/publications/2026/demo/p60-291.html'],
  ['Size of the economy per person, 1970 to 2025', 'Bureau of Economic Analysis, through FRED', 'https://fred.stlouisfed.org/series/A939RX0Q048SBEA'],
  ['US health spending, 1960 to 2025', 'Centers for Medicare and Medicaid Services', 'https://www.cms.gov/data-research/statistics-trends-and-reports/national-health-expenditure-data/nhe-fact-sheet'],
  ['Total wages and prices, 2025', 'Bureau of Economic Analysis, through FRED', 'https://fred.stlouisfed.org/series/A4102C1A027NBEA'],
  ['How pay is spread among workers, 2023', 'Social Security Administration', 'https://www.ssa.gov/cgi-bin/netcomp.cgi?year=2023'],
  ['Investment income by income group, 2023', 'IRS, Table 1.4', 'https://www.irs.gov/pub/irs-soi/23in14ar.xls'],
  ['How selling changes with the tax rate, 2021', 'Agersnap and Zidar, American Economic Review: Insights', 'https://www.aeaweb.org/doi/10.1257/aeri.20200535'],
  ['What higher taxes on the wealthy would raise, 2026', 'The Budget Lab at Yale', 'https://budgetlab.yale.edu/research/revenue-higher-taxes-top-tool'],
  ['Number of people, 2025', 'Census Bureau', 'https://www.census.gov/newsroom/press-kits/2026/national-state-population-estimates.html'],
  ['Spending by country, 1970 to 2024', 'Peterson-KFF Health System Tracker, from OECD data', 'https://www.healthsystemtracker.org/spending/health-spending-u-s-compare-countries/'],
  ['Why the US spends more, 2025', 'KFF', 'https://www.kff.org/health-costs/how-do-healthcare-prices-and-use-in-the-u-s-compare-to-other-countries/'],
  ['US health spending, total and per person, 2024', 'American Medical Association, from CMS data', 'https://www.ama-assn.org/system/files/prp-national-health-expenditures-increased-healthcare-utilization.pdf'],
  ['Length of life by country, 2024', 'Peterson-KFF Health System Tracker', 'https://www.healthsystemtracker.org/health-well-being/u-s-life-expectancy-compare-countries/'],
  ['Skipping care because of cost, 2026', 'Commonwealth Fund', 'https://www.commonwealthfund.org/publications/surveys/2026/dec/how-other-countries-protect-people-from-high-costs-2026-intl-survey'],
  ['Waiting for surgery, 2023', 'The Health Foundation, from the Commonwealth Fund survey', 'https://www.health.org.uk/reports-and-analysis/briefings/feeling-the-pressure-what-the-2023-commonwealth-fund-survey-reveals'],
  ['What patients pay in the Netherlands, 2026', 'Government of the Netherlands', 'https://www.rijksoverheid.nl/themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/zorgverzekering/eigen-risico-zorgverzekering'],
  ['What patients pay in Switzerland', 'Swiss Federal Office of Public Health', 'https://www.bag.admin.ch/en/health-insurance-co-payment-for-persons-resident-in-switzerland'],
  ['How each country works, 2020', 'Commonwealth Fund country profiles', 'https://www.commonwealthfund.org/sites/default/files/2020-12/International_Profiles_of_Health_Care_Systems_Dec2020.pdf'],
] as const;
