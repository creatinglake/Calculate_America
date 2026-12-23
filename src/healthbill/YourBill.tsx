/** The first screen: everything the US spends on healthcare, shared equally, and who pays it. */
import { NATION } from '../data/healthcare';
import { today, typical, type Size } from '../model/healthBill';
import { big, Choice, SIZES, usd } from './parts';

export function YourBill({ size, setSize }: { size: Size; setSize: (s: Size) => void }) {
  const all = typical('average', size), { total } = today(all);
  const shown = [
    ['you', 'Premiums, from people and employers', all.you],
    ['atCare', 'What people pay for care', all.atCare],
    ['others', 'Taxpayers and other sources', all.others],
  ] as const;
  return (
    <section className="hb-band hb-pale hb-first">
      <div className="hb-in">
        <div className="hb-ask">
          <h1>What does healthcare really cost?</h1>
          <p className="hb-lead">See what we pay now, what we might pay under other systems, and how each one would affect your bottom line.</p>
          <p className="hb-total"><b>{big(NATION.health)}</b> is what the whole US spent on healthcare in 2025.</p>
          <Choice<Size> label="Show the cost for" value={size} options={SIZES} onPick={setSize} />
        </div>
        <div className="hb-card" aria-live="polite">
          <p className="hb-label">{size === 'one' ? "One person's share" : 'Four equal shares'} of all US health spending</p>
          <p className="hb-big" data-testid="bill">{usd(total)}<small> a year</small></p>
          <div className="hb-bar hb-tall" aria-hidden>{shown.map(([k, , n]) => <i key={k} className={`hb-${k}`} style={{ width: `${(n / total) * 100}%` }} />)}</div>
          <ul className="hb-lines">{shown.map(([k, name, n]) => <li key={k}><i className={`hb-${k}`} />{name}<b>{usd(n)}</b></li>)}</ul>
          <p className="hb-note">This is everything the US spent on healthcare in 2025, split evenly among everyone. It includes older and very sick people, and things like public health, research and new hospitals.</p>
        </div>
      </div>
    </section>
  );
}
