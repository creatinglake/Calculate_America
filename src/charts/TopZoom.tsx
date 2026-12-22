/**
 * The top 1%, magnified in steps. Each bar is the highlighted slice of the bar
 * above, stretched to full width, so groups too small to see stay readable.
 */
import { useState } from 'react';
import { mean, topShare, type Distribution } from '../engine';
import { money, pct } from '../ui/format';
import { useTween } from '../ui/useTween';
import { ChartFrame } from './ChartFrame';

const TOPS = [
  { top: 0.01, name: 'top 1%', people: '1 in 100 adults', color: 'var(--g-t09)', ink: 'var(--g-t09-ink)' },
  { top: 0.001, name: 'top 0.1%', people: '1 in 1,000 adults', color: 'var(--g-t009)', ink: 'var(--g-t009-ink)' },
  { top: 0.0001, name: 'top 0.01%', people: '1 in 10,000 adults', color: 'var(--g-t001)', ink: 'var(--g-t001-ink)' },
] as const;

/** "about 470 times the average income", to two figures. */
function versusAverage(n: number): string {
  if (Math.abs(n - 1) < 0.05) return 'the same as the average income';
  return `about ${Number(n.toPrecision(2)).toLocaleString('en-US')} times the average income`;
}

export function TopZoom({ today, scenario, year, label, custom, dollars }: {
  today: Distribution; scenario: Distribution; year: number; label: string; custom: boolean;
  /** Today's dollars per data dollar. */
  dollars: number;
}) {
  const [which, setWhich] = useState<'today' | 'scenario'>('today');
  const d = which === 'today' ? today : scenario;
  const shares = TOPS.map((t) => topShare(d, t.top));
  const parts = shares.map((s, i) => (i === 0 ? s : s / shares[i - 1]!));
  const shown = useTween(parts);
  const all = { today: TOPS.map((t) => topShare(today, t.top)), scenario: TOPS.map((t) => topShare(scenario, t.top)) };
  const average = mean(today) * dollars;
  const table = (
    <table className="data-table">
      <thead>
        <tr><th scope="col">Group</th><th scope="col">Share of all income, today ({year})</th><th scope="col">{label}</th><th scope="col">Average income, today</th><th scope="col">{label}</th></tr>
      </thead>
      <tbody>
        {TOPS.map((t, i) => (
          <tr key={t.name}>
            <th scope="row">T{t.name.slice(1)}</th>
            <td>{pct(all.today[i]!)}</td><td>{pct(all.scenario[i]!)}</td>
            <td>{money((all.today[i]! / t.top) * average)}</td><td>{money((all.scenario[i]! / t.top) * average)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <ChartFrame
      title="Zoom in on the top 1%"
      description="The very top is too small to see in the chart above, so each bar here enlarges the colored slice of the bar before it."
      table={table}
      tools={
        <div role="radiogroup" aria-label="Which division to show" className="pill-opts">
          {(['today', 'scenario'] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={which === k} onClick={() => setWhich(k)}>
              {k === 'today' ? `Today (${year})` : label}
            </button>
          ))}
        </div>
      }
    >
      {TOPS.map((t, i) => {
        const w = shown[i]! * 100;
        const prev = TOPS[i - 1];
        const whole = prev ? `the ${prev.name}'s income` : 'all income in America';
        const text = pct(parts[i]!, 0);
        return (
          <div key={t.name}>
            <p className="zoom-line">
              <strong>The {t.name}</strong> ({t.people}) get{' '}
              <strong>{text} of {whole}</strong>
              {prev && <>, or {pct(shares[i]!)} of everyone's</>}. Each makes {versusAverage(shares[i]! / t.top)}, on average.
            </p>
            <div className="zoom-bar" role="img" aria-label={`${t.name}: ${text} of ${whole}`}
              style={{ background: prev ? prev.color : 'var(--border)' }}>
              <span className="zoom-slice" style={{ width: `${w}%`, background: t.color, color: t.ink }}>{shown[i]! > 0.09 ? text : ''}</span>
            </div>
            {i < TOPS.length - 1 && (
              <svg className="zoom-fan" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
                <polygon points={`${100 - w},0 100,0 100,10 0,10`} fill={t.color} opacity={0.22} />
              </svg>
            )}
          </div>
        );
      })}
      {which === 'scenario' && custom && (
        <p className="fine">You set the top 1%'s share. How it splits up inside the top 1% follows today's pattern.</p>
      )}
    </ChartFrame>
  );
}
