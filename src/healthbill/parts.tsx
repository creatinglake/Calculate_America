/** Small shared pieces of the healthcare tool. */
import type { ReactNode } from 'react';
import { COVERAGE, typical, type Bill, type Coverage, type Household, type Size } from '../model/healthBill';

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** For figures the model works out, which are only good to about a hundred dollars. */
export const about = (n: number) => usd(Math.round(n / 100) * 100);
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

const PARTS = [['premium', 'Premiums, from you and your employer'], ['levy', 'New charge on pay'], ['atCare', 'What you pay for care'], ['others', 'Taxpayers and others']] as const;

export function BillBar({ bill, max }: { bill: Bill; max: number }) {
  const shown = PARTS.filter(([k]) => bill[k] > 0);
  return (
    <div className="hb-bar" role="img" aria-label={shown.map(([k, name]) => `${name} ${about(bill[k])}`).join(', ')}>
      {shown.map(([k, name]) => <i key={k} className={`hb-${k}`} style={{ width: `${(bill[k] / max) * 100}%` }} title={`${name}: ${about(bill[k])}`} />)}
    </div>
  );
}
export const BillKey = () => <ul className="hb-key">{PARTS.map(([k, name]) => <li key={k}><i className={`hb-${k}`} />{name}</li>)}</ul>;

const COVER: Record<Coverage, string> = { average: 'Everyone in the US', job: 'With job insurance', own: 'Buying their own', medicare: 'On Medicare', medicaid: 'On Medicaid', none: 'Uninsured' };

export const SIZES: readonly (readonly [Size, string])[] = [['one', '1 person'], ['family', 'Family of 4']];

/** Whose costs the four options show. */
export function Who({ home, set }: { home: Household; set: (h: Household) => void }) {
  return (
    <div className="hb-who">
      <Choice label="Show what it means for" value={home.coverage} options={COVERAGE.map((c) => [c, COVER[c]] as const)} onPick={(c) => set(typical(c, home.size))} />
      <Choice<Size> label="How many people" value={home.size} options={home.coverage === 'medicare' ? [SIZES[0]!, ['family', 'A couple']] : SIZES} onPick={(s) => set(typical(home.coverage, s))} />
    </div>
  );
}

export function Money({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="hb-money">{label}
      <span><b aria-hidden>$</b><input inputMode="numeric" value={value.toLocaleString('en-US')} onChange={(e) => onChange(Math.min(9_999_999, Number(e.target.value.replace(/\D/g, ''))))} /></span>
    </label>
  );
}
