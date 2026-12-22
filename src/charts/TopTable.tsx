/**
 * The top 1% and the smaller groups inside it, beside a typical adult. Income
 * compares today with the chosen division; wealth shows what each group owns.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { buildQuantile, mean, topShare, type Distribution } from '../engine';
import { BILLIONAIRES } from '../data/billionaires';
import { pct } from '../ui/format';
import { CompareTable, count, dollars, inWords } from './CompareTable';

type View = 'income' | 'wealth';
const TOPS = [
  { size: 0.01, name: 'Top 1%', color: 'var(--g-t09)' },
  { size: 0.001, name: 'Top 0.1%', color: 'var(--g-t009)' },
  { size: 0.0001, name: 'Top 0.01%', color: 'var(--g-t001)' },
] as const;

export function TopTable({ income, scenario, wealth, adults, year, label, custom, source }: {
  income: Distribution; scenario: Distribution; wealth: Distribution; adults: number; year: number;
  label: string; custom: boolean; source: string;
}) {
  const [view, setView] = useState<View>('income');
  // A newly picked division changes income, so show that.
  const seen = useRef(label);
  useEffect(() => {
    if (seen.current !== label) setView('income');
    seen.current = label;
  }, [label]);

  const average = mean(income), owned = mean(wealth);
  const rich = BILLIONAIRES[2023], newest = BILLIONAIRES[2026];
  const medianIncome = buildQuantile(income).q(0.5), medianWealth = buildQuantile(wealth).q(0.5);
  const wealthRows = [
    ...TOPS.map((t) => {
      const share = topShare(wealth, t.size);
      return { name: t.name, color: t.color, people: adults * t.size, total: share * owned * adults, share, each: (share * owned) / t.size };
    }),
    { name: 'Billionaires', color: 'var(--text)', people: rich.people, total: rich.wealth, share: rich.wealth / (owned * adults), each: rich.wealth / rich.people },
  ];

  return (
    <section className="card" aria-labelledby="top-table-h">
      <p className="glance">{view === 'income' ? 'Income at the very top' : 'Wealth at the very top'}</p>
      <h2 id="top-table-h" className="card-title">Inside the top 1%</h2>
      <p className="sub">
        {view === 'income' ? 'What people make in a year, before taxes. Both columns divide the same total.' : 'What people own today, minus what they owe.'}{' '}
        Each group is part of the one above it.
      </p>
      <div className="chart-tools">
        <div role="radiogroup" aria-label="What to show" className="pill-opts">
          {(['income', 'wealth'] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => setView(k)}>{k === 'income' ? 'Income' : 'Wealth'}</button>
          ))}
        </div>
      </div>
      {view === 'income' ? (
        <CompareTable average={average} adults={adults} year={year} label={label}
          rows={TOPS.map((t) => ({ ...t, now: topShare(income, t.size), then: topShare(scenario, t.size) }))}
          typical={{ now: medianIncome, then: buildQuantile(scenario).q(0.5) * (average / mean(scenario)) }} />
      ) : (
        <table className="top-table">
          <thead><tr><th scope="col">Group</th><th scope="col">Group's total wealth</th><th scope="col">Per person</th></tr></thead>
          <tbody>
            <tr className="typical">
              <th scope="row" colSpan={2}>Typical adult<small>Half own more, half own less. Makes {dollars(medianIncome)} a year.</small></th>
              <td><strong>{dollars(medianWealth)}</strong></td>
            </tr>
            {wealthRows.map((r) => (
              <tr key={r.name} style={{ '--c': r.color } as CSSProperties}>
                <th scope="row">{r.name}<small>{count(r.people)} people</small></th>
                <td>
                  <strong>{inWords(r.total)}</strong><small>{pct(r.share)} of all wealth</small>
                  <span className="top-bar" aria-hidden><span style={{ width: `${Math.min(1, r.share) * 100}%` }} /></span>
                </td>
                <td><strong>{inWords(r.each)}</strong><small>{Number((r.each / medianWealth).toPrecision(2)).toLocaleString('en-US')}× typical</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {view === 'income' && custom && (
        <p className="fine">You set the top 1%'s share. How it splits up inside the top 1% follows today's pattern.</p>
      )}
      <p className="fine">
        Adults only, in {year} dollars. {view === 'wealth'
          ? <>Sources: World Inequality Database; Forbes for billionaires ({rich.people} in the US in 2023). The two count wealth differently, so compare them loosely. By March 2026 Forbes counted {newest.people}, with {inWords(newest.wealth)}.</>
          : <>{source} Billionaires are under Wealth, because there's no reliable figure for their income.</>}
      </p>
    </section>
  );
}
