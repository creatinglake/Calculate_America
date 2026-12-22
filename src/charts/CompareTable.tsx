/**
 * Income (or wealth) today beside the same total under the chosen division. Both columns show the
 * same three things in the same units: the group's total in trillions, its
 * percent of the whole, and dollars per person.
 */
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
export function count(n: number): string {
  if (n >= 1e6) return `${n >= 1e7 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1)} million`;
  return (n >= 1000 ? Number(n.toPrecision(2)) : n).toLocaleString('en-US');
}

export interface CompareRow {
  name: string;
  /** Part of all adults in the group. */
  size: number;
  /** Part of the total; text where there's no figure. */
  now: number;
  then?: number | string;
}

export function CompareTable({ rows, average, adults, year, label, typical, of = 'income' }: {
  rows: CompareRow[]; average: number; adults: number; year: number;
  /** The chosen division; leave out to show today alone. */
  label?: string;
  typical?: { now: number; then?: number };
  of?: 'income' | 'wealth';
}) {
  const cell = (share: number | string | undefined, size: number, side: 'now' | 'then') => (
    <td className={side}>
      {typeof share !== 'number' ? <span className="top-blank">{share}</span> : <>
        <strong>{trillions(share * average * adults)}</strong>
        <span className="each">{dollars((share * average) / size)} <small>each</small></span>
        <small>{pct(share)} of all {of}</small>
        <span className="top-bar" aria-hidden><span style={{ width: `${Math.min(1, share) * 100}%` }} /></span>
      </>}
    </td>
  );
  const span = label ? 2 : 1;
  const each = (v: number, side: string) => <td className={side}><span className="each">{dollars(v)} <small>each</small></span></td>;
  // Each group is a line with its name, then today and the division side by side.
  return (
    <table className="top-table">
      <thead>
        <tr>
          <th scope="col" className="now">Today<small>How {of} is really split ({year})</small></th>
          {label && <th scope="col" className="then">{label}<small>Same total, split this way</small></th>}
        </tr>
      </thead>
      {typical && (
        <tbody className="typical">
          <tr><th scope="rowgroup" colSpan={span}>Typical adult <small>half {of === 'income' ? 'make' : 'own'} more, half {of === 'income' ? 'make' : 'own'} less</small></th></tr>
          <tr>{each(typical.now, 'now')}{label && typical.then !== undefined && each(typical.then, 'then')}</tr>
        </tbody>
      )}
      {rows.map((r) => (
        <tbody key={r.name}>
          <tr><th scope="rowgroup" colSpan={span}>{r.name} <small>{count(adults * r.size)} people</small></th></tr>
          <tr>{cell(r.now, r.size, 'now')}{label && cell(r.then, r.size, 'then')}</tr>
        </tbody>
      ))}
    </table>
  );
}
