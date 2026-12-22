/**
 * The top 1% and the smaller groups inside it, beside a typical adult: how
 * many people, what the group has in total, and what that is per person.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { buildQuantile, mean, topShare, type Distribution } from '../engine';
import { BILLIONAIRES } from '../data/billionaires';
import { money, pct } from '../ui/format';

type View = 'wealth' | 'today' | 'scenario';
const TOPS = [
  { top: 0.01, name: 'Top 1%', color: 'var(--g-t09)' },
  { top: 0.001, name: 'Top 0.1%', color: 'var(--g-t009)' },
  { top: 0.0001, name: 'Top 0.01%', color: 'var(--g-t001)' },
] as const;

const two = (n: number) => Number(n.toPrecision(2));
/** "2.6 million", "26,000", "735". */
function count(n: number): string {
  if (n >= 1e6) return `${n >= 1e7 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1)} million`;
  return (n >= 1000 ? two(n) : n).toLocaleString('en-US');
}
/** "$4.8 trillion", "$17 million", "$76,200". */
function amount(n: number): string {
  for (const [size, word] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']] as const) {
    if (n >= size) return `$${(n / size).toFixed(n >= 10 * size ? 0 : 1)} ${word}`;
  }
  return money(n);
}

export function TopTable({ income, scenario, wealth, adults, year, label, custom, source }: {
  income: Distribution; scenario: Distribution; wealth: Distribution; adults: number; year: number;
  label: string; custom: boolean; source: string;
}) {
  const [view, setView] = useState<View>('wealth');
  // Follow a newly picked division.
  const seen = useRef(label);
  useEffect(() => {
    if (seen.current !== label) setView('scenario');
    seen.current = label;
  }, [label]);

  const d = view === 'wealth' ? wealth : view === 'today' ? income : scenario;
  // Every division shares out today's total.
  const average = mean(view === 'wealth' ? wealth : income);
  const typical = buildQuantile(d).q(0.5) * (average / mean(d));
  const total = average * adults;
  const noun = view === 'wealth' ? 'wealth' : 'income';
  const times = (x: number) => (Math.abs(x / typical - 1) < 0.05 ? 'same as typical' : `${two(x / typical).toLocaleString('en-US')}× typical`);
  const rich = BILLIONAIRES[2023], newest = BILLIONAIRES[2026];
  const rows = [
    ...TOPS.map((t) => {
      const share = topShare(d, t.top);
      return { name: t.name, color: t.color, people: adults * t.top, total: share * total, share, each: (share * average) / t.top };
    }),
    { name: 'Billionaires', color: 'var(--text)', people: rich.people, total: rich.wealth, share: rich.wealth / total, each: rich.wealth / rich.people },
  ];
  const views: [View, string][] = [['wealth', 'Wealth today'], ['today', 'Income today'], ['scenario', label]];

  return (
    <section className="card" aria-labelledby="top-table-h">
      <h2 id="top-table-h" className="card-title">Inside the top 1%</h2>
      <p className="sub">
        {view === 'wealth' ? 'What people own, minus what they owe.' : view === 'today' ? 'What people make in a year, before taxes.' : `Yearly income if today's total were divided like this: ${label}.`}{' '}
        Each group is part of the one above it.
      </p>
      <div className="chart-tools">
        <div role="radiogroup" aria-label="What to show" className="pill-opts">
          {views.map(([k, text]) => (
            <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => setView(k)}>{text}</button>
          ))}
        </div>
      </div>
      <table className="top-table">
        <thead>
          <tr><th scope="col">Group</th><th scope="col">Group's total {noun}</th><th scope="col">Per person</th></tr>
        </thead>
        <tbody>
          <tr className="typical">
            <th scope="row" colSpan={2}>Typical adult<small>{view === 'wealth' ? `Half own more, half own less. Makes ${money(buildQuantile(income).q(0.5))} a year.` : 'Half make more, half make less.'}</small></th>
            <td><strong>{money(typical)}</strong></td>
          </tr>
          {rows.map((r) => {
            const blank = r.name === 'Billionaires' && view !== 'wealth';
            return (
              <tr key={r.name} style={{ '--c': r.color } as CSSProperties}>
                <th scope="row"><span className="top-name">{r.name}</span><small>{count(r.people)} people</small></th>
                {blank ? <td colSpan={2} className="top-blank">No reliable income figure</td> : (
                  <>
                    <td>
                      <strong>{amount(r.total)}</strong><small>{pct(r.share)} of it all</small>
                      <span className="top-bar" aria-hidden><span style={{ width: `${Math.min(1, r.share) * 100}%` }} /></span>
                    </td>
                    <td><strong>{amount(r.each)}</strong><small>{times(r.each)}</small></td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {view === 'scenario' && custom && (
        <p className="fine">You set the top 1%'s share. How it splits up inside the top 1% follows today's pattern.</p>
      )}
      <p className="fine">
        Adults only, in {year} dollars. {view === 'wealth'
          ? <>Sources: World Inequality Database; Forbes for billionaires ({rich.people} in the US in 2023). The two count wealth differently, so compare them loosely. By March 2026 Forbes counted {newest.people}, with {amount(newest.wealth)}.</>
          : source}
      </p>
    </section>
  );
}
