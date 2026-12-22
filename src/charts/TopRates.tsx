/** The top federal income tax rate by year, beside what the top 1% paid on average in all taxes. */
import { scaleLinear } from 'd3-scale';
import { curveStepAfter, line } from 'd3-shape';
import { useState, type PointerEvent } from 'react';
import type { Tradeoffs } from '../data/load';
import { pct } from '../ui/format';
import { ChartFrame } from './ChartFrame';

const H = 260, M = { top: 12, right: 14, bottom: 26, left: 44 };

export function TopRates({ data }: { data: Tradeoffs }) {
  const W = window.matchMedia('(max-width: 40rem)').matches ? 360 : 680;
  const [hover, setHover] = useState<number | null>(null);
  const top = Object.entries(data.topRate).map(([y, v]) => ({ y: Number(y), v }));
  const avg = Object.entries(data.topAverageRate).map(([y, v]) => ({ y: Number(y), v }));
  const first = top[0]!.y, last = top[top.length - 1]!.y;
  const x = scaleLinear().domain([first, last]).range([M.left, W - M.right]);
  const y = scaleLinear().domain([0, 1]).range([H - M.bottom, M.top]);
  const at = hover ?? last;
  const paid = data.topAverageRate[String(at)];
  const path = line<{ y: number; v: number }>().x((d) => x(d.y)).y((d) => y(d.v));
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setHover(Math.min(last, Math.max(first, Math.round(x.invert(((e.clientX - box.left) / box.width) * W)))));
  };
  const table = (
    <table className="data-table">
      <thead><tr><th scope="col">Year</th><th scope="col">Top federal income tax rate</th><th scope="col">Top 1%'s average rate, all taxes</th></tr></thead>
      <tbody>{top.map((r) => {
        const p = data.topAverageRate[String(r.y)];
        return <tr key={r.y}><th scope="row">{r.y}</th><td>{pct(r.v)}</td><td>{p === undefined ? '–' : pct(p)}</td></tr>;
      })}</tbody>
    </table>
  );
  return (
    <ChartFrame title="The top tax rate, and what was actually paid" description={`The highest federal income tax rate each year, ${first} to ${last}. Move across the chart to see any year.`} table={table}>
      <ul className="legend-row">
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-now)' }} />Top federal income tax rate</li>
        <li><span aria-hidden className="sw" style={{ background: 'var(--line-base)' }} />Share of income the top 1% paid in all taxes</li>
        <li className="tabular"><strong>{at}: top rate {pct(data.topRate[String(at)]!)}{paid === undefined ? '' : `, paid ${pct(paid)}`}</strong></li>
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ marginTop: '0.75rem', touchAction: 'pan-y' }} role="img" onPointerMove={move} onPointerLeave={() => setHover(null)}
        aria-label="The top rate rose above 90 percent in the 1940s and 1950s, fell to 28 percent by 1988 and is 37 percent now. The top 1 percent's average rate over all taxes moved much less.">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--gridline)'} />
            <text x={M.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize="12" fill="var(--text-muted)">{t * 100}%</text>
          </g>
        ))}
        {(W < 400 ? [1920, 1950, 1980, 2010] : [1920, 1940, 1960, 1980, 2000, 2020]).map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--text-muted)">{t}</text>
        ))}
        {hover !== null && <line x1={x(at)} x2={x(at)} y1={M.top} y2={H - M.bottom} stroke="var(--axis)" />}
        <path d={path.curve(curveStepAfter)(top) ?? ''} fill="none" stroke="var(--line-now)" strokeWidth={2} />
        <path d={line<{ y: number; v: number }>().x((d) => x(d.y)).y((d) => y(d.v))(avg) ?? ''} fill="none" stroke="var(--line-base)" strokeWidth={2} />
      </svg>
      <p className="fine">
        Sources: Tax Policy Center (top rate); Piketty, Saez and Zucman (average rate, to {avg[avg.length - 1]!.y}). The two lines
        measure different things: the first is one tax on the last dollar, the second is every tax, federal, state and local, on all income.
      </p>
    </ChartFrame>
  );
}
