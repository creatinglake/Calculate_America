"""Citation and license for each source. build.py adds file hashes and
retrieval dates from raw/fetch_log.json and writes public/data/manifest.json.

License wording must match what VERIFICATION.md records.
"""
from __future__ import annotations

SOURCES = [
    {
        "id": "wid",
        "title": "World Inequality Database (WID.world)",
        "url": "https://wid.world/data/",
        "files": [f"WID_{k}_{c}.csv" for c in
                  ("US", "SE", "DK", "NO", "FI", "FR", "DE", "GB", "QX")
                  for k in ("data", "metadata")],
        "used_for": "US pre-tax income and wealth by percentile (127 bins, 1962-2023), "
                    "adult population, price index, comparison countries, 1928 top shares.",
        "license": "CC BY-NC-SA 4.0, as marked on WID.world charts. Terms for bulk "
                   "downloads not separately stated (VERIFICATION.md V8).",
        "citation": "World Inequality Database (WID.world), per-country bulk files. "
                    "US series: Piketty, Saez and Zucman; wealth: Saez and Zucman (2020); "
                    "European series: Blanchet, Chancel and Gethin.",
    },
    {
        "id": "psz2022",
        "title": "Piketty, Saez and Zucman, Distributional National Accounts for the "
                 "United States, updated series (February 2022)",
        "url": "https://gabriel-zucman.eu/usdina/",
        "files": ["PSZ2022AppendixTablesII(Distrib).xlsx"],
        "used_for": "US post-tax disposable cash income by percentile (Table C4b, "
                    "1962-2019); checks against Tables B1 and C1b.",
        "license": "Not stated on the source page; published by the authors for public use.",
        "citation": "Piketty, T., Saez, E. and Zucman, G. (2018). Distributional National "
                    "Accounts: Methods and Estimates for the United States. Quarterly "
                    "Journal of Economics 133(2): 553-609. Updated series, February 2022.",
    },
    {
        "id": "autensplinter",
        "title": "Auten and Splinter, Income Inequality in the United States: Using Tax "
                 "Data to Measure Long-term Trends (extension through 2022)",
        "url": "https://davidsplinter.com/",
        "files": ["AutenSplinter-IncomeIneq.xlsx"],
        "used_for": "Alternative pre-tax group shares, 1962-2022 (Table C2, Pre-tax "
                    "National Income), applied to the PSZ shape.",
        "license": "Not stated on the source page; published by the authors for public use.",
        "citation": "Auten, G. and Splinter, D. (2024). Income Inequality in the United "
                    "States: Using Tax Data to Measure Long-term Trends. Journal of "
                    "Political Economy 132(7). Data extended through 2022.",
    },
    {
        "id": "dfa",
        "title": "Federal Reserve Board, Distributional Financial Accounts",
        "url": "https://www.federalreserve.gov/releases/z1/dataviz/dfa/",
        "files": ["dfa.zip"],
        "used_for": "Household net worth shares by wealth group, quarterly from 1989 Q3 "
                    "(history chart only).",
        "license": "Not yet verified (VERIFICATION.md V13).",
        "citation": "Board of Governors of the Federal Reserve System, Distributional "
                    "Financial Accounts of the United States.",
    },
    {
        "id": "bea",
        "title": "US Bureau of Economic Analysis, National Income and Product Accounts",
        "url": "https://apps.bea.gov/national/Release/TXT/",
        "files": ["NipaDataA.txt", "SeriesRegister.txt"],
        "used_for": "Compensation-to-wages ratio and national income (NIPA Table 1.12).",
        "license": "Not yet verified.",
        "citation": "US Bureau of Economic Analysis, NIPA Table 1.12, National Income by "
                    "Type of Income.",
    },
    {
        "id": "irs-soi",
        "title": "IRS Statistics of Income, Individual Income Tax Returns",
        "url": "https://www.irs.gov/statistics/soi-tax-stats-individual-time-series-statistical-tables",
        "files": ["53soireppt1ar.pdf", "63inar.pdf", "80inar.pdf", "23in11si.xls", "05in01an.xls",
                  "histab23.xls"],
        "used_for": "Total adjusted gross income for 1953, 1963, 1980 and 2023 "
                    "(taxable-base ratio in tax mode).",
        "license": "Not yet verified.",
        "citation": "Internal Revenue Service, Statistics of Income: Individual Income Tax "
                    "Returns (1953, 1963, 1980 reports; Publication 1304 Table 1.1, 2023).",
    },
    {
        "id": "ipums-cps",
        "title": "IPUMS CPS, Annual Social and Economic Supplement (survey years 1963 and 2024)",
        "url": "https://cps.ipums.org/",
        "files": [],
        "used_for": "Methods-page panel only (survey vs tax data at the top) and a "
                    "regression test. Aggregates only; microdata is not published.",
        "license": "IPUMS terms of use: no redistribution of microdata; cite IPUMS.",
        "citation": "IPUMS CPS, University of Minnesota, www.ipums.org. Extract version "
                    "to confirm with Adam (VERIFICATION.md V18).",
    },
    {
        "id": "taxfoundation",
        "title": "Tax Foundation, Historical U.S. Federal Individual Income Tax Rates "
                 "and Brackets, 1862-2025",
        "url": "https://taxfoundation.org/data/all/federal/historical-income-tax-rates-brackets/",
        "files": [],
        "used_for": "Statutory federal income tax schedules (tax mode).",
        "license": "Not yet verified.",
        "citation": "Tax Foundation, Historical U.S. Federal Individual Income Tax Rates "
                    "& Brackets, 1862-2025. Downloaded by Adam Lake, October 2026.",
    },
    {
        "id": "bls-cpi",
        "title": "US Bureau of Labor Statistics, Consumer Price Index for All Urban "
                 "Consumers (CPI-U), series CUUR0000SA0",
        "url": "https://www.bls.gov/cpi/",
        "files": ["CUUR0000SA0.json"],
        "used_for": "Converting the income a user enters (today's dollars) into the "
                    "data's dollars.",
        "license": "Not yet verified.",
        "citation": "US Bureau of Labor Statistics, CPI-U, all items, US city average, "
                    "not seasonally adjusted.",
    },
    {
        "id": "worldbank",
        "title": "World Bank, World Development Indicators",
        "url": "https://data.worldbank.org/indicator/NY.GDP.PCAP.KD",
        "files": ["gdp_per_person_constant.json", "gdp_per_person_ppp.json"],
        "used_for": "GDP per person, growth and level, on the trade-offs page.",
        "license": "CC BY 4.0, per the World Bank's dataset terms.",
        "citation": "World Bank, World Development Indicators, NY.GDP.PCAP.KD and NY.GDP.PCAP.PP.KD.",
    },
    {
        "id": "bls-age",
        "title": "BLS, Usual Weekly Earnings of Wage and Salary Workers, Table 3, third quarter 2026",
        "url": "https://www.bls.gov/news.release/wkyeng.t03.htm",
        "files": [],
        "used_for": "Size of the typical climb in pay over a career on the calculator page (about 1% a year).",
        "license": "Public domain (US government).",
        "citation": "US Bureau of Labor Statistics, Usual Weekly Earnings, Table 3, third quarter 2026.",
    },
    {
        "id": "forbes",
        "title": "Forbes, The World's Billionaires (2023 and 2026 lists)",
        "url": "https://www.forbes.com/billionaires/",
        "files": [],
        "used_for": "Number and total wealth of US billionaires on the calculator page (735 people, "
                    "$4.5 trillion in 2023; 989 people, $8.4 trillion in 2026).",
        "license": "Published totals only, as reported in the press.",
        "citation": "Forbes, The World's Billionaires, 2023 and 2026. Totals as reported by news coverage.",
    },
    {
        "id": "tpc",
        "title": "Tax Policy Center, Historical Highest Marginal Income Tax Rates, 1913-2026",
        "url": "https://taxpolicycenter.org/statistics/historical-highest-marginal-income-tax-rates",
        "files": [],
        "used_for": "Top federal income tax rate by year on the trade-offs page.",
        "license": "Not yet verified.",
        "citation": "Tax Policy Center, Historical Highest Marginal Income Tax Rates, 29 September 2026.",
    },
]
