/** Yearly income growth by country: everyone's average beside the bottom half's. */
import type { Tradeoffs } from '../data/load';
import { pct } from '../ui/format';
import { ChartFrame } from './ChartFrame';

export const COUNTRY: Record<string, string> = {
  US: 'United States', NO: 'Norway', SE: 'Sweden', GB: 'United Kingdom', FI: 'Finland', DK: 'Denmark', FR: 'France', DE: 'Germany',
};

export function CountryGrowth({ data }: { data: Tradeoffs }) {
  const { first, last } = data.meta;
  const rows = Object.entries(data.areas).sort((a, b) => b[1].growth.b50 - a[1].growth.b50);
  const max = Math.max(...rows.flatMap(([, a]) => [a.growth.all, a.growth.b50]));
  const bar = (v: number, color: string, name: string) => (
    <div className="growth-bar" role="img" aria-label={`${name}: ${pct(v)} a year`}>
      <span style={{ width: `${(v / max) * 82}%`, background: color }} /><b>{pct(v)}</b>
    </div>
  );
  const table = (
    <table className="data-table">
      <thead><tr><th scope="col">Country</th><th scope="col">Everyone</th><th scope="col">Bottom half</th><th scope="col">Top 1%</th><th scope="col">Bottom half, after taxes and benefits*</th><th scope="col">GDP per person, growth</th><th scope="col">GDP per person, {last}</th></tr></thead>
      <tbody>
        {rows.map(([c, a]) => (
          <tr key={c}>
            <th scope="row">{COUNTRY[c]}</th><td>{pct(a.growth.all)}</td><td>{pct(a.growth.b50)}</td><td>{pct(a.growth.top1)}</td>
            <td>{pct(a.afterTaxB50Growth)}</td><td>{pct(a.gdpGrowth)}</td><td>${a.gdpPerPerson.toLocaleString('en-US')}</td>
          </tr>
        ))}
      </tbody>
      <tfoot><tr><td colSpan={7}>* To {data.meta.afterTaxLast}. GDP per person is adjusted for prices in each country.</td></tr></tfoot>
    </table>
  );
  return (
    <ChartFrame title="How fast incomes grew" description={`Average growth per year after inflation, ${first} to ${last}, income before taxes.`} table={table}>
      <ul className="legend-row">
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-now)' }} />Everyone's average</li>
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-base)' }} />The bottom half</li>
      </ul>
      <div className="growth">
        {rows.map(([c, a]) => (
          <div key={c} className="growth-row">
            <p>{COUNTRY[c]}</p>
            <div>{bar(a.growth.all, 'var(--line-now)', `${COUNTRY[c]}, everyone`)}{bar(a.growth.b50, 'var(--line-base)', `${COUNTRY[c]}, bottom half`)}</div>
          </div>
        ))}
      </div>
      <p className="fine">Source: World Inequality Database, income per adult aged 20 and over. The table adds GDP per person from the World Bank.</p>
    </ChartFrame>
  );
}
