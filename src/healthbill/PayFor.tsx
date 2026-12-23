/** How Medicare for All would be paid for: the tax, always next to what people pay today. */
import { useState } from 'react';
import { BUNDLES, NATION, type Wealthy } from '../data/healthcare';
import { example, taxRate, type Size, type Tax } from '../model/healthBill';
import { about, Choice, usd } from './parts';

/** The short version of each bundle, always in view. */
const NOTE: Record<Wealthy, string> = {
  none: 'Everyone pays the same rate on income above the line, from work or investments. No other taxes go up.',
  some: 'This would take a top income tax rate of 39.6%, up from 37%, a higher top tax rate on investment profits, a stronger estate tax, and a 1% yearly tax on fortunes over $50 million.',
  lot: 'This would take a top income tax rate of 50%, up from 37%, twice today\'s top tax rate on investment profits, a much stronger estate tax, and a 2% yearly tax on fortunes over $50 million.',
};
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function PayFor({ size }: { size: Size }) {
  const [plan, setPlan] = useState<Tax>({ skip: 30000, wealthy: 'some' });
  const { skip, wealthy } = plan, rate = taxRate(plan), bundle = wealthy === 'none' ? undefined : BUNDLES[wealthy];
  const x = example(size, plan), max = Math.max(x.now, x.tax), who = size === 'one' ? 'person' : 'family';
  const less = example(size, { ...plan, wealthy: 'none' }).tax - x.tax;
  return (
    <div className="hb-skip">
      <h3>How would we pay for it?</h3>
      <p>We already spend <b>{NATION.economy}% of our whole economy</b> on healthcare. You just don't see it as a tax. Medicare for All with no copays would replace premiums and medical bills with a new tax.</p>
      <div className="hb-pay">
        <div className="hb-example" data-testid="example" aria-live="polite">
          <p className="hb-rate"><b>{pct(rate)}</b><span>new tax on income above {usd(skip)}{size === 'family' && ' per adult'}</span></p>
          <h4>{size === 'one' ? 'One person' : 'Family of 4'} with job insurance, {usd(x.pay)} pay</h4>
          <div className="hb-pair"><span>Paid now</span><div><i className="hb-us" style={{ width: `${(x.now / max) * 100}%` }} /></div><b>{about(x.now)}</b></div>
          <div className="hb-pair"><span>New tax</span><div><i className="hb-them" style={{ width: `${(x.tax / max) * 100}%` }} /></div><b>{about(x.tax)}</b></div>
          <p>{x.now >= x.tax ? <b className="hb-save">{about(x.now - x.tax)} less a year</b> : <b className="hb-more">{about(x.tax - x.now)} more a year</b>}</p>
        </div>
        <div className="hb-controls">
          <label>
            <span>Income each person keeps free of the new tax: <b>{usd(skip)}</b></span>
            <input type="range" min="0" max="100000" step="5000" value={skip} aria-valuetext={usd(skip)} onChange={(e) => setPlan({ ...plan, skip: Number(e.target.value) })} />
            <span className="hb-ends" aria-hidden><span>$0</span><span>$100,000</span></span>
          </label>
          <p className="hb-fine">Keeping more income free raises the rate, because the same money has to come from less income.</p>
          <Choice<Wealthy> label="How much more should the wealthy pay?" value={wealthy} options={[['none', 'Nothing extra'], ['some', 'Some'], ['lot', 'A lot']]} onPick={(w) => setPlan({ ...plan, wealthy: w })} />
          <div data-testid="wealthy">
            <p>{NOTE[wealthy]}</p>
            {bundle && (
              <>
                <p>That would raise about <b>${Math.round(bundle.raises / 10) * 10} billion a year</b>. {less >= 50 ? <>It saves this {who} <b>{about(less)} a year</b> compared with nothing extra.</> : <>This {who} already pays no new tax, so it wouldn't change their cost.</>}</p>
                <details><summary>What's in this?</summary>
                  <ul className="hb-parts">{bundle.parts.map(([what, bn]) => <li key={what}><span>{what}</span><b>${bn} billion</b></li>)}</ul>
                  <p className="hb-fine">These are estimates for a year, after people avoid some of the tax. They come from <a href="https://budgetlab.yale.edu/research/revenue-higher-taxes-top-tool">a tool by the Budget Lab at Yale</a>. Wealth tax estimates vary a lot, and courts could strike one down.</p>
                </details>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="hb-fine"><b>Your employer pays most of today's premium.</b> "Paid now" counts that money, plus what people typically pay for care. You only come out ahead by this much if your employer passes its savings on as higher pay.</p>
      <p className="hb-fine"><b>Some people would pay more.</b> {size === 'one' ? 'For one person' : 'For a family of 4'} with job insurance, that starts at about {usd(Math.round(x.even / 1000) * 1000)} in pay. It also includes some people who pay little for coverage now, such as retirees with a lot of investment income.{size === 'family' && ` We assume two adults who earn the same. If one person earned all ${usd(x.pay)}, the tax would be ${about((x.pay - skip) * rate)}.`}</p>
    </div>
  );
}
