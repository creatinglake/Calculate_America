/**
 * The top 1% and the smaller groups inside it, beside a typical adult: today
 * against the chosen division, for income or for wealth.
 */
import { useState } from 'react';
import { buildQuantile, mean, topShare, type Distribution } from '../engine';
import { BILLIONAIRES } from '../data/billionaires';
import { CompareTable, trillions } from './CompareTable';

type View = 'income' | 'wealth';
const TOPS = [
  { size: 0.01, name: 'Top 1%' },
  { size: 0.001, name: 'Top 0.1%' },
  { size: 0.0001, name: 'Top 0.01%' },
] as const;

/** What a typical adult has when `average` is shared out this way. */
const typicalOf = (d: Distribution, average: number) => buildQuantile(d).q(0.5) * (average / mean(d));

export function TopTable({ income, scenario, wealth, wealthScenario, adults, year, label, equal, custom, source, wealthNote }: {
  income: Distribution; scenario: Distribution; wealth: Distribution;
  /** Wealth under the chosen division, or null when there's no data for it. */
  wealthScenario: Distribution | null;
  adults: number; year: number; label: string; equal: boolean; custom: boolean; source: string; wealthNote: string;
}) {
  const [view, setView] = useState<View>('income');
  const now = view === 'income' ? income : wealth;
  const then = view === 'income' ? scenario : wealthScenario;
  const average = mean(now);
  const rich = BILLIONAIRES[2023], newest = BILLIONAIRES[2026];
  const rows = TOPS.map((t) => ({ ...t, now: topShare(now, t.size), then: then ? topShare(then, t.size) : undefined }));
  const billionaires = {
    name: 'Billionaires', size: rich.people / adults, now: rich.wealth / (average * adults),
    then: equal ? 'There would be none' : 'No figure for this split',
  };

  return (
    <section className="card" aria-labelledby="top-table-h">
      <p className="glance">{view === 'income' ? 'Income at the very top' : 'Wealth at the very top'}</p>
      <h2 id="top-table-h" className="card-title">Inside the top 1%</h2>
      <p className="sub">
        {view === 'income'
          ? 'What people make in a year, before taxes.'
          : 'What people own, like homes, savings and stocks, minus what they owe.'}{' '}
        Each group is part of the one above it.
      </p>
      <div className="chart-tools">
        <div role="radiogroup" aria-label="What to show" className="pill-opts">
          {(['income', 'wealth'] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={view === k} onClick={() => setView(k)}>{k === 'income' ? 'Income' : 'Wealth'}</button>
          ))}
        </div>
      </div>
      {!then && (
        <p className="assumption">Your sliders divide income. They can't tell us how wealth would be divided, so this shows today only. Pick another split to compare.</p>
      )}
      <CompareTable of={view} average={average} adults={adults} year={year} label={then ? label : undefined}
        rows={view === 'income' ? rows : [...rows, billionaires]}
        typical={{ now: typicalOf(now, average), then: then ? typicalOf(then, average) : undefined }} />
      {view === 'income' && custom && (
        <p className="fine">You set the top 1%'s share. How it splits up inside the top 1% follows today's pattern.</p>
      )}
      <p className="fine">
        Adults only, in {year} dollars. {view === 'wealth'
          ? <>{wealthNote} Billionaires are from Forbes ({rich.people} in the US in 2023), which counts wealth differently, so compare them loosely. By March 2026 Forbes counted {newest.people}, with {trillions(newest.wealth)}.</>
          : <>{source} Billionaires are under Wealth, because there's no reliable figure for their income.</>}
      </p>
    </section>
  );
}
