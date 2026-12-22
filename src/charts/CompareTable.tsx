/**
 * Income today beside income under the chosen division. Both columns show the
 * same three things in the same units: the group's total in trillions, its
 * percent of all income, and dollars per person.
 */
import type { CSSProperties } from 'react';
import { pct } from '../ui/format';

/** Always trillions, with enough digits for the smallest groups. */
export function trillions(n: number): string {
  const t = n / 1e12;
  return `$${t >= 0.095 ? t.toFixed(2) : t.toPrecision(1)} trillion`;
}
/** Whole dollars to three figures: "$1,850,000". */
export function dollars(n: number): string {
  return `$${Number(n.toPrecision(3)).toLocaleString('en-US')}`;
}
/** "$44.9 trillion", "$17.2 million", for amounts of very different sizes. */
export function inWords(n: number): string {
  for (const [size, word] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']] as const) {
    if (n >= size) return `$${(n / size).toFixed(n >= 100 * size ? 0 : 1)} ${word}`;
  }
  return dollars(n);
}
export function count(n: number): string {
  if (n >= 1e6) return `${n >= 1e7 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1)} million`;
  return (n >= 1000 ? Number(n.toPrecision(2)) : n).toLocaleString('en-US');
}

export interface CompareRow {
  name: string;
  /** Part of all adults in the group. */
  size: number;
  now: number;
  then: number;
  color?: string;
}

export function CompareTable({ rows, average, adults, year, label, typical }: {
  rows: CompareRow[]; average: number; adults: number; year: number; label: string;
  typical?: { now: number; then: number };
}) {
  const cell = (share: number, size: number) => (
    <td>
      <strong>{trillions(share * average * adults)}</strong>
      <span className="each">{dollars((share * average) / size)} <small>each</small></span>
      <small>{pct(share)} of all income</small>
      <span className="top-bar" aria-hidden><span style={{ width: `${Math.min(1, share) * 100}%` }} /></span>
    </td>
  );
  // Each group is a line with its name, then today and the division side by side.
  return (
    <table className="top-table compare">
      <thead><tr><th scope="col">Today ({year})</th><th scope="col">{label}</th></tr></thead>
      {typical && (
        <tbody className="typical">
          <tr><th scope="rowgroup" colSpan={2}>Typical adult <small>half make more, half make less</small></th></tr>
          <tr>{[typical.now, typical.then].map((v, i) => <td key={i}><span className="each">{dollars(v)} <small>each</small></span></td>)}</tr>
        </tbody>
      )}
      {rows.map((r) => (
        <tbody key={r.name} style={{ '--c': r.color ?? 'var(--line-now)' } as CSSProperties}>
          <tr><th scope="rowgroup" colSpan={2}>{r.name} <small>{count(adults * r.size)} people</small></th></tr>
          <tr>{cell(r.now, r.size)}{cell(r.then, r.size)}</tr>
        </tbody>
      ))}
    </table>
  );
}
