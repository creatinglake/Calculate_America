/** What a new system could save, four ways to do it, and how to pay for it. */
import { NATION } from '../data/healthcare';
import { halfway, SAVED, type Size } from '../model/healthBill';
import { PayFor } from './PayFor';
import { about, Band, big, Choice, leftOver, SIZES } from './parts';

/** `from` names the countries the savings are measured against. Leave it out for all six. `saves: false` is for changes too small to save. */
interface Option { name: string; like: string; what: string; good: string; hard: string; basis: string; from?: readonly string[]; saves?: false }
const OPTIONS: readonly Option[] = [
  { name: 'Medicare for All, no copays', like: 'Like Canada and the UK, but covering more', what: 'One public plan. You pay nothing when you get care.', good: 'Cost never keeps anyone from seeing a doctor.', hard: 'The biggest tax increase. People would use more care, so waits could grow.', basis: 'Halfway to what Canada and the UK spend. This plan would cover more than theirs, so it could save less.', from: ['Canada', 'United Kingdom'] },
  { name: 'Medicare for All, small copays', like: 'Like Taiwan', what: 'One public plan. You pay a small amount for most visits, up to a low yearly limit.', good: 'Small copays discourage visits people don\'t need.', hard: 'Taxes go up, and copays can also make some people skip care they do need.', basis: 'Halfway to what the six countries above spend.' },
  { name: 'Everyone gets a private plan', like: 'Like the Netherlands and Switzerland', what: 'You choose a private plan, and insurers must take you. Premiums and taxes share the cost.', good: 'You can pick your insurer and switch.', hard: 'Premiums are still a big bill, so many families need help paying.', basis: 'Halfway to what the Netherlands and Switzerland spend.', from: ['Netherlands', 'Switzerland'] },
  { name: 'Fix what we have', like: 'The US today, with changes', what: 'Keep today\'s insurance, but help more people afford it and limit some prices.', good: 'The smallest change. Most people keep their plan.', hard: 'Total spending stays about the same.', basis: 'Based on a 2019 Urban Institute study of smaller changes.', saves: false },
];

function Card({ option: o, size }: { option: Option; size: Size }) {
  const h = halfway(size, o.from), who = size === 'one' ? 'per person' : 'per family of 4', left = o.saves === false ? 1 : h.after / h.now;
  return (
    <li data-testid="option">
      <div className="hb-head"><h3>{o.name}</h3><p>{o.like}</p></div>
      <p className={o.saves === false ? 'hb-cover hb-not' : 'hb-cover'}>{o.saves === false ? 'Some people would still have no insurance' : 'Covers everyone, with or without a job'}</p>
      <div className="hb-saves">
        {o.saves === false ? <p><b>About $0 saved</b>Costs stay close to today's {about(h.now)} {who}.</p>
          : <p><b>Save {about(h.saved)} a year</b>{who}, and {big(h.nation)} for the whole country</p>}
        <div className="hb-split" aria-hidden><i style={{ width: `${left * 100}%` }}>{o.saves === false ? about(h.now) : leftOver(h.now, h.saved)}</i>{left < 1 && <i style={{ width: `${(1 - left) * 100}%` }}>Saved</i>}</div>
        <p className="hb-fine">{o.basis}</p>
      </div>
      <p>{o.what}</p>
      <p><b>Upside:</b> {o.good}</p>
      <p><b>Downside:</b> {o.hard}</p>
    </li>
  );
}

export function Rebuild({ size, setSize }: { size: Size; setSize: (s: Size) => void }) {
  const h = halfway(size), who = size === 'one' ? 'per person' : 'per family of 4';
  return (
    <Band id="rebuild" title="How could we rebuild it, and what would we save?" lead="Other wealthy countries cover everyone and spend far less. What if we got just halfway there?">
      <Choice<Size> label="Show the cost for" value={size} options={SIZES} onPick={setSize} />
      <div className="hb-gap" data-testid="goal">
        <h3>If we got halfway to what other countries spend, we'd save:</h3>
        <ul>
          <li><b>{about(h.saved)}</b> {who}, every year</li>
          <li><b>{big(h.nation)}</b> as a country, every year</li>
        </ul>
        <div className="hb-pair"><span>Today</span><div><i className="hb-us" style={{ width: '100%' }} /></div><b>{about(h.now)}</b></div>
        <div className="hb-pair"><span>Halfway there</span><div><i className="hb-them" style={{ width: `${(h.after / h.now) * 100}%` }} /></div><b>{leftOver(h.now, h.saved)}</b></div>
        <p><b>And everyone would be covered.</b> In 2025, about 27 million Americans had no insurance all year.</p>
        <p className="hb-fine">Halfway is a goal, not a prediction. It's about {Math.round(SAVED * 100)}% less than we spend now. A <a href="https://ysph.yale.edu/news-article/universal-health-coverage-could-save-one-trillion-dollars-and-114000-lives-every-year/">2026 Yale study</a> found that Medicare for All could cover everyone and cost nearly 20% less. Other experts haven't reviewed that study yet. Getting there would mean paying hospitals and drug companies less, and it would likely take years.</p>
      </div>
      <h3 className="hb-sub">Four ways to do it</h3>
      <p>Each full bar is what we spend now {who}. The savings are goals, and they differ because the countries differ. Charging copays or not isn't what sets them apart. All of these countries limit prices.</p>
      <ul className="hb-options">
        {OPTIONS.map((o) => <Card key={o.name} option={o} size={size} />)}
      </ul>
      <PayFor size={size} />
      <details><summary>How we worked this out</summary>
        <p>We take the average spending per person in the six countries above, and close half the gap between it and the US. The four cards do the same with the countries each idea is modeled on. The new tax uses the main goal, {about(halfway(size).saved)} {who}. We assume the savings are shared evenly by families, employers and taxpayers.</p>
        <p>In 2025, Americans and their employers spent about $1.77 trillion on private insurance and $588 billion directly on care. People on Medicare paid another $172 billion in premiums. Tax credits already cover about $100 billion of the insurance cost. Medicare for All with no copays would have to raise the rest, less the savings. Taxes that already pay for healthcare don't change. The other new systems would need a smaller tax, because people would still pay copays or premiums.</p>
        <p>The new tax covers income from work and investments. Investment income means interest, dividends and profits from selling investments, about ${(NATION.investments / 1000).toFixed(2)} trillion on 2023 tax returns. When the tax on those profits goes up, people sell less, so it raises less money. We count that, using research that puts the most money at a total rate of about 38% to 47%. We leave out business owners' profits. Taxing those too would lower the rate.</p>
        <p>The amounts from the wealthy come from a tool by the Budget Lab at Yale. It scores the taxes as one bundle, after people avoid some of them and the pieces overlap. We scaled its ten-year totals to the size of the 2025 economy. It doesn't know about our new tax, so the two together could raise somewhat less.</p>
        <p>We treat the new tax the way premiums work now, before income tax. For fixing what we have, the Urban Institute found in 2019 that smaller changes would raise total spending by 0% to 1.1%. This is a rough guide, not a forecast.</p>
      </details>
    </Band>
  );
}
