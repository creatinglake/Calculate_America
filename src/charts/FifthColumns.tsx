/**
 * The country in five equal groups of people: each group's share of all
 * income today and under the chosen division, with the top 1% marked inside
 * the top fifth.
 */
import type { FifthShares } from '../engine';
import { pct } from '../ui/format';
import { ChartFrame } from './ChartFrame';
import { CompareTable } from './CompareTable';

const COLUMNS = ['q1', 'q2', 'q3', 'q4', 'top20'] as const;
type Column = (typeof COLUMNS)[number];
const LABEL: Record<Column, string> = { q1: 'Bottom 20%', q2: 'Second 20%', q3: 'Middle 20%', q4: 'Fourth 20%', top20: 'Top 20%' };
const HEIGHT = 220;

const shareOf = (s: FifthShares, c: Column) => (c === 'top20' ? s.q5 + s.top1 : s[c]);

export function FifthColumns({ today, scenario, year, label, percentile, source, average, adults }: {
  today: FifthShares; scenario: FifthShares; year: number; label: string; percentile: number | null; source: string;
  /** Average income per adult in the data, and how many adults. */
  average: number; adults: number;
}) {
  const max = Math.max(...COLUMNS.flatMap((c) => [shareOf(today, c), shareOf(scenario, c)]));
  const mine = percentile === null ? -1 : Math.min(4, Math.floor(percentile * 5));
  const bar = (s: FifthShares, c: Column, cls: string, name: string) => {
    const v = shareOf(s, c);
    const top1 = c === 'top20' ? s.top1 : 0;
    const note = `${LABEL[c]}, ${name}: ${pct(v)} of all income${top1 ? `, of which the top 1%: ${pct(top1)}` : ''}`;
    return (
      <div className="fifth-bar" role="img" aria-label={note} title={note}>
        <span className="fifth-val">{pct(v, 0)}</span>
        {top1 > 0 && <span className="fifth-top1" style={{ height: (top1 / max) * HEIGHT }} />}
        <span className={cls} style={{ height: ((v - top1) / max) * HEIGHT }} />
      </div>
    );
  };
  const table = (
    <>
      <CompareTable average={average} adults={adults} year={year} label={label} rows={[
        ...COLUMNS.map((c) => ({ name: LABEL[c], size: 0.2, now: shareOf(today, c), then: shareOf(scenario, c) })),
        { name: 'Top 1%', size: 0.01, now: today.top1, then: scenario.top1, color: 'var(--g-t09)' },
      ]} />
      <p className="fine table-note">The top 1% is part of the top 20%. Adults only, in {year} dollars.</p>
    </>
  );
  return (
    <ChartFrame
      glance="Share of all income"
      title="Who gets how much"
      description="Every group is the same number of people. The columns show how much of the country's income each one gets."
      table={table}
    >
      <ul className="legend-row">
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-now)' }} />Today ({year})</li>
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-base)' }} />{label}</li>
        <li><span aria-hidden className="sw" style={{ background: 'var(--g-t09)' }} />Top 1%, inside the top 20%</li>
      </ul>
      <div className="fifths">
        {COLUMNS.map((c, i) => (
          <div key={c} className="fifth" data-you={i === mine}>
            <div className="fifth-bars" style={{ height: HEIGHT + 24 }}>
              {bar(today, c, 'cmp-now', 'today')}
              {bar(scenario, c, 'cmp-base', label)}
            </div>
            <p className="fifth-label">{LABEL[c]}</p>
            {i === mine && <p className="fifth-you">You</p>}
          </div>
        ))}
      </div>
      <p className="fine" style={{ marginTop: '0.9rem' }}>{source}</p>
    </ChartFrame>
  );
}
