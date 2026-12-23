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
  /** Billions of people: everyone, and adults on neither Medicare nor Medicaid (269.8 million, less 69.3 and 39.3). */
  people: 0.3419, otherAdults: 0.1612,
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
  /** Marketplace benchmark plan, 2026: $625 a month at age 40 (KFF). A child costs 0.765 / 1.278 as much under the federal age scale. */
  benchmark: { one: 625 * 12, family: Math.round(625 * 12 * (2 + (2 * 0.765) / 1.278)) },
  /** Spent at the doctor, hospital or pharmacy, per person, 2025 (CMS). */
  atCare: 1717,
  /** Medicare: what the program spends on each person, 2025 (Trustees), and what each person pays, premiums included, 2023 (KFF). */
  medicare: { program: 18650, person: 6459 },
  /** The basic Medicare Part B premium, 2026: $202.90 a month (Medicare Trustees). */
  partB: 2435,
  /** Medicaid spending per adult in the expansion group and per child, fiscal 2024 (MACPAC). */
  medicaid: { adult: 8685, child: 4683 },
  /** People uninsured all year, under 65: paid themselves, and paid by others. KFF's 2013 figures ($500 and $1,943), raised with US health spending per person since then. */
  uninsured: { person: 923, others: 3588 },
} as const;

/** The 2026 marketplace tax credit: percent of income people pay for the benchmark plan, by income as a share of the poverty line (IRS). */
export const CREDIT = {
  poverty: { one: 15650, family: 32150 },
  steps: [[0, 1.33, 2.1, 2.1], [1.33, 1.5, 3.14, 4.19], [1.5, 2, 4.19, 6.6], [2, 2.5, 6.6, 8.44], [2.5, 3, 8.44, 9.96], [3, 4.000001, 9.96, 9.96]],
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
  { name: 'Netherlands', spend: 8436, life: 81.9, skipped: 11, surgery: 58, how: 'Everyone must have private insurance. Insurers have to accept everyone, and the government sets the rules and helps people pay.', limit: '€385 a year for most care. Seeing your family doctor is free.' },
  { name: 'Germany', spend: 9365, life: 81.2, skipped: 15, surgery: 50, how: 'Most people belong to one of many nonprofit insurance funds. Workers and employers each pay a share of wages.', limit: '2% of household income, or 1% for people with a long-term illness' },
  { name: 'Canada', spend: 7301, life: 82.2, skipped: 22, surgery: null, how: 'Each province runs one public plan, paid for with taxes. Doctors are mostly in private practice.', limit: 'Nothing for doctors and hospitals. Medicine and dental care are often separate.' },
  { name: 'United Kingdom', spend: 6747, life: 81.3, skipped: 13, surgery: 31, how: 'The government pays for care with taxes, and it runs most hospitals itself.', limit: 'Nothing for doctors and hospitals. There are some charges for medicine and dental care.' },
  { name: 'Switzerland', spend: 9963, life: 84.2, skipped: 24, surgery: 44, how: 'Everyone must buy private insurance. The basic plan is nonprofit, and people with lower incomes get help paying.', limit: 'CHF 1,000 a year on the standard plan (2020 rules)' },
  { name: 'Japan', spend: 5790, life: 84.1, skipped: 10, surgery: null, how: 'Everyone has public insurance through work or where they live. The government sets one price list for the whole country.', limit: '10% to 30% of each bill, up to a monthly limit based on income' },
];

/** `copays` marks a plan that still charges something at the doctor. */
export interface Study { id: string; name: string; by: string; year: number; low: number; high?: number; copays?: boolean; url: string }
/** Published estimates of how total US health spending would change under Medicare for All, in percent. */
export const STUDIES: readonly Study[] = [
  { id: 'yale26', name: 'Yale, newest study', by: 'Not yet reviewed by other experts', year: 2026, low: -19.7, url: 'https://ysph.yale.edu/news-article/universal-health-coverage-could-save-one-trillion-dollars-and-114000-lives-every-year/' },
  { id: 'yale20', name: 'Yale, earlier study', by: 'Published in The Lancet', year: 2020, low: -13, url: 'https://doi.org/10.1016/S0140-6736(19)33019-3' },
  { id: 'umass', name: 'University of Massachusetts', by: 'PERI', year: 2018, low: -9.6, url: 'https://peri.umass.edu/publication/economic-analysis-of-medicare-for-all/' },
  { id: 'simple', name: 'Urban Institute, simpler plan', by: 'Some copays, fewer benefits', year: 2019, low: -6, copays: true, url: 'https://datacenter.commonwealthfund.org/sites/default/files/2019-10/Blumberg_comparing_reform_options_building_ACA_single_payer_db.pdf' },
  { id: 'rand', name: 'RAND', by: 'Higher if there are enough doctors to meet demand', year: 2019, low: 1.8, high: 9.8, url: 'https://www.rand.org/pubs/research_reports/RR3106.html' },
  { id: 'broad', name: 'Urban Institute, broad plan', by: 'No copays, plus dental, vision and long-term care', year: 2019, low: 20.6, url: 'https://datacenter.commonwealthfund.org/sites/default/files/2019-10/Blumberg_comparing_reform_options_building_ACA_single_payer_db.pdf' },
];

/** Covering everyone with a choice of private or public plans: Urban Institute's two options, 2019 ($22.6 and $19.1 billion less, of about $3.5 trillion). */
export const PLANS_RANGE = [-0.006, -0.005] as const;
/** Smaller fixes to today's system: Urban Institute's four options, 2019, from no increase to 1.1% more. */
export const FIX_RANGE = [0, 0.011] as const;

export const HEALTH_SOURCES = [
  ['Insurance through a job, 2026', 'KFF Employer Health Benefits Survey', 'https://www.kff.org/private-insurance/workers-now-pay-7471-on-average-annually-for-family-health-coverage-up-9-or-621-from-2025-benchmark-employer-health-benefits-survey-finds/'],
  ['Marketplace premiums, 2026', 'KFF', 'https://www.healthsystemtracker.org/brief/higher-premium-payments-or-higher-deductibles-the-tradeoffs-aca-enrollees-face/'],
  ['Who gets marketplace tax credits, 2026', 'Centers for Medicare and Medicaid Services', 'https://www.cms.gov/files/document/health-insurance-exchanges-2026-open-enrollment-report.pdf'],
  ['How the marketplace tax credit works, 2026', 'IRS, Rev. Proc. 2025-25', 'https://www.irs.gov/irb/2025-32_IRB'],
  ['Federal help for health insurance, 2026 to 2036', 'Congressional Budget Office', 'https://www.cbo.gov/publication/62539'],
  ['What Medicare spends per person, 2025', 'Medicare Trustees', 'https://www.cms.gov/oact/tr'],
  ['What people on Medicare pay, 2023', 'KFF', 'https://www.kff.org/medicare/key-facts-about-health-care-affordability-for-people-with-medicare/'],
  ['What Medicaid spends per person, 2024', 'MACPAC', 'https://www.macpac.gov/wp-content/uploads/2026/12/EXHIBIT-22.-Medicaid-Benefit-Spending-Per-FYE-Enrollee-by-State-and-Eligibility-Group-FY-2024.pdf'],
  ['Care for uninsured people, 2013', 'KFF', 'https://www.kff.org/affordable-care-act/uncompensated-care-for-the-uninsured-in-2013-a-detailed-examination/'],
  ['US health spending, 1960 to 2025', 'Centers for Medicare and Medicaid Services', 'https://www.cms.gov/data-research/statistics-trends-and-reports/national-health-expenditure-data/nhe-fact-sheet'],
  ['Total wages and prices, 2025', 'Bureau of Economic Analysis, through FRED', 'https://fred.stlouisfed.org/series/A4102C1A027NBEA'],
  ['How pay is spread among workers, 2023', 'Social Security Administration', 'https://www.ssa.gov/cgi-bin/netcomp.cgi?year=2023'],
  ['Investment income by income group, 2023', 'IRS, Table 1.4', 'https://www.irs.gov/pub/irs-soi/23in14ar.xls'],
  ['How selling changes with the tax rate, 2021', 'Agersnap and Zidar, American Economic Review: Insights', 'https://www.aeaweb.org/doi/10.1257/aeri.20200535'],
  ['What higher taxes on the wealthy would raise, 2026', 'The Budget Lab at Yale', 'https://budgetlab.yale.edu/research/revenue-higher-taxes-top-tool'],
  ['Number of adults, 2025', 'Census Bureau', 'https://www.census.gov/newsroom/press-kits/2026/national-state-population-estimates.html'],
  ['Number of people on Medicaid, 2026', 'Centers for Medicare and Medicaid Services', 'https://www.medicaid.gov/medicaid/program-information/medicaid-and-chip-enrollment-data/report-highlights'],
  ['Smaller fixes, and covering everyone with private or public plans, 2019', 'Urban Institute and Commonwealth Fund', 'https://datacenter.commonwealthfund.org/sites/default/files/2019-10/Blumberg_comparing_reform_options_building_ACA_single_payer_db.pdf'],
  ['Spending by country, 1970 to 2024', 'Peterson-KFF Health System Tracker, from OECD data', 'https://www.healthsystemtracker.org/spending/health-spending-u-s-compare-countries/'],
  ['Why the US spends more, 2025', 'KFF', 'https://www.kff.org/health-costs/how-do-healthcare-prices-and-use-in-the-u-s-compare-to-other-countries/'],
  ['US health spending, total and per person, 2024', 'American Medical Association, from CMS data', 'https://www.ama-assn.org/system/files/prp-national-health-expenditures-increased-healthcare-utilization.pdf'],
  ['Length of life by country, 2024', 'Peterson-KFF Health System Tracker', 'https://www.healthsystemtracker.org/health-well-being/u-s-life-expectancy-compare-countries/'],
  ['Skipping care because of cost, 2026', 'Commonwealth Fund', 'https://www.commonwealthfund.org/publications/surveys/2026/dec/how-other-countries-protect-people-from-high-costs-2026-intl-survey'],
  ['Waiting for surgery, 2023', 'The Health Foundation, from the Commonwealth Fund survey', 'https://www.health.org.uk/reports-and-analysis/briefings/feeling-the-pressure-what-the-2023-commonwealth-fund-survey-reveals'],
  ['How each country works, 2020', 'Commonwealth Fund country profiles', 'https://www.commonwealthfund.org/sites/default/files/2020-12/International_Profiles_of_Health_Care_Systems_Dec2020.pdf'],
] as const;
