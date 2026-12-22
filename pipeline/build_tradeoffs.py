"""Write public/data/tradeoffs.json for the trade-offs page.

Usage: python build_tradeoffs.py   (after fetch_wid.py and build.py)

- Yearly growth of real pre-tax income per adult, 1980 to 2023, for everyone,
  the bottom half and the top 1% (WID, equal-split adults).
- Growth and level of GDP per person (World Bank).
- Top federal income tax rate by year (Tax Policy Center, manual/top_rates.csv)
  and the top 1%'s average rate over all taxes (Piketty, Saez and Zucman).
"""
from __future__ import annotations

import csv
import json

import psz
import wid
from build import write
from common import PIPELINE, RAW, download

AREAS = ["US", "NO", "SE", "GB", "FI", "DK", "FR", "DE"]
ISO3 = {"US": "USA", "NO": "NOR", "SE": "SWE", "GB": "GBR", "FI": "FIN", "DK": "DNK", "FR": "FRA", "DE": "DEU"}
FIRST, LAST = 1980, 2023
WB = "https://api.worldbank.org/v2/country/{}/indicator/{}?format=json&per_page=2000&date=1980:2025"


def growth(s, a: int = FIRST, b: int = LAST) -> float:
    return round(float((s[b] / s[a]) ** (1 / (b - a)) - 1), 5)


def world_bank(indicator: str, name: str) -> dict[str, dict[int, float]]:
    path = RAW / "worldbank" / f"{name}.json"
    download(WB.format(";".join(ISO3.values()), indicator), path)
    out: dict[str, dict[int, float]] = {}
    for r in json.loads(path.read_text())[1]:
        if r["value"] is not None:
            out.setdefault(r["countryiso3code"], {})[int(r["date"])] = r["value"]
    return out


def main() -> None:
    gdp = world_bank("NY.GDP.PCAP.KD", "gdp_per_person_constant")
    ppp = world_bank("NY.GDP.PCAP.PP.KD", "gdp_per_person_ppp")
    areas = {}
    for c in AREAS:
        df = wid.load(c)
        s = {k: wid.series(df, "aptincj992", p) for k, p in
             (("all", "p0p100"), ("b50", "p0p50"), ("top1", "p99p100"))}
        after = wid.series(df, "adiincj992", "p0p50")
        share = {k: wid.series(df, "sptincj992", p) for k, p in (("b50", "p0p50"), ("top1", "p99p100"))}
        areas[c] = {
            "growth": {k: growth(v) for k, v in s.items()},
            "afterTaxB50Growth": growth(after, FIRST, 2022),
            "share": {k: {str(y): round(float(v[y]), 4) for y in (FIRST, LAST)} for k, v in share.items()},
            "gdpGrowth": growth(gdp[ISO3[c]]),
            "gdpPerPerson": round(ppp[ISO3[c]][LAST]),
        }
    with (PIPELINE / "manual" / "top_rates.csv").open() as f:
        rates = {r["year"]: float(r["rate"]) for r in csv.DictReader(f)}
    write("tradeoffs", {
        "meta": {"first": FIRST, "last": LAST, "afterTaxLast": 2022, "sources": ["wid", "worldbank", "tpc", "psz2022"]},
        "areas": areas, "topRate": rates, "topAverageRate": top1_average_rate(),
    })


def top1_average_rate() -> dict[str, float]:
    """The top 1%'s average rate over all taxes, federal, state and local (PSZ Table G1)."""
    g1 = psz.share_table("TG1")
    return {str(y): round(g1[y]["Top 1%"], 4) for y in sorted(g1) if g1[y].get("Top 1%") == g1[y].get("Top 1%")}


if __name__ == "__main__":
    main()
