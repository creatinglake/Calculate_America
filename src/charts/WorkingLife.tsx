/** Extra income added up over the years worked, and what the saved part grew to. */
import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { useState, type PointerEvent } from 'react';
import { useTween } from '../ui/useTween';
import { moneyDiff, moneyShort } from '../ui/format';
import { ChartFrame } from './ChartFrame';

type Row = { year: number; total: number; wealth: number };
const H = 240, M = { top: 12, right: 14, bottom: 26, left: 56 };

export function WorkingLife({ rows: target, source }: { rows: Row[]; source: string }) {
  const shown = useTween(target.flatMap((r) => [r.total, r.wealth]));
  const rows = target.map((r, i) => ({ year: r.year, total: shown[2 * i]!, wealth: shown[2 * i + 1]! }));
  // Narrower drawing on phones, so the axis text stays readable.
  const W = window.matchMedia('(max-width: 40rem)').matches ? 360 : 640;
  const [hover, setHover] = useState<number | null>(null);
  const first = rows[0]!.year, last = rows[rows.length - 1]!.year;
  const values = rows.flatMap((r) => [r.total, r.wealth]);
  const x = scaleLinear().domain([first, last]).range([M.left, W - M.right]);
  const y = scaleLinear().domain([Math.min(0, ...values), Math.max(0, ...values)]).nice().range([H - M.bottom, M.top]);
  const path = (k: 'total' | 'wealth') => line<Row>().x((r) => x(r.year)).y((r) => y(r[k]))(rows) ?? '';
  const at = rows.find((r) => r.year === hover) ?? rows[rows.length - 1]!;
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const yr = Math.round(x.invert(((e.clientX - box.left) / box.width) * W));
    setHover(Math.min(last, Math.max(first, yr)));
  };
  const table = (
    <table className="data-table">
      <thead><tr><th scope="col">By the end of</th><th scope="col">Change in income, added up</th><th scope="col">Change in wealth from investing</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.year}><th scope="row">{r.year}</th><td>{moneyDiff(r.total)}</td><td>{moneyDiff(r.wealth)}</td></tr>)}</tbody>
    </table>
  );
  return (
    <ChartFrame glance="Income and wealth over time" title="How it adds up over your working years" description="The difference from what you'd have had, year by year. Move across the chart to see any year." table={table}>
      <ul className="legend-row">
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-base)' }} />Change in income, added up</li>
        <li><span aria-hidden className="sw" style={{ background: 'var(--text)' }} />Change in wealth from investing</li>
        <li className="tabular"><strong>{at.year}: {moneyDiff(at.total)} income, {moneyDiff(at.wealth)} wealth</strong></li>
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ marginTop: '0.75rem', touchAction: 'pan-y' }} role="img"
        onPointerMove={move} onPointerLeave={() => setHover(null)}
        aria-label={`From ${first} to ${last} the income difference adds up to ${moneyDiff(at.total)} and wealth from investing reaches ${moneyDiff(at.wealth)}`}>
        {y.ticks(4).map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--gridline)'} />
            <text x={M.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize="12" fill="var(--text-muted)">{moneyShort(t)}</text>
          </g>
        ))}
        {x.ticks(Math.min(W < 400 ? 4 : 6, rows.length - 1)).filter(Number.isInteger).map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--text-muted)">{t}</text>
        ))}
        {hover !== null && <line x1={x(at.year)} x2={x(at.year)} y1={M.top} y2={H - M.bottom} stroke="var(--axis)" />}
        {(['total', 'wealth'] as const).map((k) => {
          const color = k === 'total' ? 'var(--line-base)' : 'var(--text)';
          return (
            <g key={k}>
              <path d={path(k)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={x(at.year)} cy={y(at[k])} r={4.5} fill={color} stroke="var(--surface)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <p className="fine">{source}</p>
    </ChartFrame>
  );
}
