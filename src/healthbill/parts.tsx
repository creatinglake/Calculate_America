/** Small shared pieces of the healthcare tool. */
import type { ReactNode } from 'react';
import type { Size } from '../model/healthBill';

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** For figures the model works out, which are only good to about a hundred dollars. */
export const about = (n: number) => usd(Math.round(n / 100) * 100);
/** What's left after saving, worked out from the rounded figures shown beside it, so the three always add up. */
export const leftOver = (now: number, saved: number) => usd((Math.round(now / 100) - Math.round(saved / 100)) * 100);
/** National totals, given in billions: "$5.7 trillion", "$220 billion". */
export const big = (bn: number) => (Math.round(bn / 10) >= 100 ? `$${(bn / 1000).toFixed(1)} trillion` : `$${Math.round(bn / 10) * 10} billion`);

export function Choice<T extends string | number>({ label, value, options, onPick }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onPick: (v: T) => void;
}) {
  return (
    <div className="hb-choice" role="group" aria-label={label}>
      <span className="hb-label">{label}</span>
      <div>{options.map(([v, name]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>{name}</button>)}</div>
    </div>
  );
}

export function Band({ id, tone, title, lead, children }: { id?: string; tone?: 'pale' | 'deep'; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className={`hb-band ${tone ? `hb-${tone}` : ''}`}>
      <div className="hb-in"><div className="hb-say"><h2>{title}</h2>{lead && <p className="hb-lead">{lead}</p>}</div>{children}</div>
    </section>
  );
}

export const SIZES: readonly (readonly [Size, string])[] = [['one', '1 person'], ['family', 'Family of 4']];
