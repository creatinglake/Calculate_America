/** Small shared pieces of the healthcare tool. */
import type { ReactNode } from 'react';
import type { Bill } from '../model/healthBill';

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** For figures the model works out, which are only good to about a hundred dollars. */
export const about = (n: number) => usd(Math.round(n / 100) * 100);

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

const PARTS = [['premium', 'Premiums'], ['levy', 'New charge on pay'], ['atCare', 'At the doctor']] as const;

export function BillBar({ bill, max }: { bill: Bill; max: number }) {
  const shown = PARTS.filter(([k]) => bill[k] > 0);
  return (
    <div className="hb-bar" role="img" aria-label={shown.map(([k, name]) => `${name} ${about(bill[k])}`).join(', ') || 'Nothing to pay'}>
      {shown.map(([k, name]) => <i key={k} className={`hb-${k}`} style={{ width: `${(bill[k] / max) * 100}%` }} title={`${name}: ${about(bill[k])}`} />)}
    </div>
  );
}
export const BillKey = () => <ul className="hb-key">{PARTS.map(([k, name]) => <li key={k}><i className={`hb-${k}`} />{name}</li>)}</ul>;
