/** How a new system would be paid for: the tax, always next to what people pay today. */
import { BUNDLES, NATION, type Wealthy } from '../data/healthcare';
import { ADULTS, changeFor, direct, payCharge, today, typical, type Scenario, type Size, type Tax } from '../model/healthBill';
import { about, Choice, usd } from './parts';

const PAY: Record<Size, readonly number[]> = { one: [40000, 75000, 100000, 200000, 500000], family: [60000, 100000, 150000, 300000, 600000] };
const share = (n: number, pay: number) => { const p = (n / pay) * 100; return p > 0 && p < 1 ? 'under 1%' : `${Math.round(p)}%`; };

/** The short version of each bundle, always in view. */
const NOTE: Record<Wealthy, string> = {
  none: 'Everyone pays the same rate on income above the line, from work or investments. No other taxes go up.',
  some: 'This would take a top income tax rate of 39.6%, up from 37%, a higher top tax rate on investment profits, a stronger estate tax, and a 1% yearly tax on fortunes over $50 million.',
  lot: 'This would take a top income tax rate of 50%, up from 37%, twice today\'s top tax rate on investment profits, a much stronger estate tax, and a 2% yearly tax on fortunes over $50 million.',
};

export function PayFor({ size, scenario, tax: plan, setTax }: { size: Size; scenario: Scenario; tax: Tax; setTax: (t: Tax) => void }) {
  const { skip, invest, wealthy } = plan, c = changeFor('free', scenario), rate = payCharge('free', c.mid, plan, c.shared);
  const without = payCharge('free', c.mid, { ...plan, wealthy: 'none' }, c.shared), bundle = wealthy === 'none' ? undefined : BUNDLES[wealthy];
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const now = direct(today(typical('job', size))), free = skip * ADULTS[size];
  const tax = (pay: number, skipped = free) => Math.max(0, pay - skipped) * rate;
  const of = `${skip ? '' : 'all '}${invest ? 'income' : 'pay'}${skip ? ` above ${about(skip)}` : ''}`;
  const even = Math.round((free + now / rate) / 1000) * 1000, example = 150000;
  return (
    <div className="hb-skip hb-payfor">
      <h3>How would we pay for it?</h3>
      <p>We already spend <b>{NATION.economy}% of our whole economy</b> on healthcare. You just don't see it as a tax.</p>
      <button type="button" aria-pressed={skip > 0} onClick={() => setTax({ ...plan, skip: skip ? 0 : 30000 })}><i aria-hidden />Skip the first part of each person's income</button>
      <label>
        <span>Income each person keeps free of the new tax: <b>{usd(skip)}</b></span>
        <input type="range" min="0" max="100000" step="5000" value={skip} aria-valuetext={usd(skip)} onChange={(e) => setTax({ ...plan, skip: Number(e.target.value) })} />
        <span className="hb-ends" aria-hidden><span>$0</span><span>$100,000</span></span>
      </label>
      <Choice<Wealthy> label="How much more should the wealthy pay?" value={wealthy} options={[['none', 'Nothing extra'], ['some', 'Some'], ['lot', 'A lot']]} onPick={(w) => setTax({ ...plan, wealthy: w })} />
      <div data-testid="wealthy">
        <p>{NOTE[wealthy]}</p>
        {bundle && (
          <>
            <p>That would raise about <b>${Math.round(bundle.raises / 10) * 10} billion a year</b>{without <= 1 && <>, and lower the new tax for everyone from {pct(without)} to <b>{pct(rate)}</b></>}.</p>
            <details><summary>What's in this?</summary>
              <ul className="hb-parts">{bundle.parts.map(([what, bn]) => <li key={what}><span>{what}</span><b>${bn} billion</b></li>)}</ul>
              <p className="hb-fine">These are estimates for a year, after people avoid some of the tax. They come from <a href="https://budgetlab.yale.edu/research/revenue-higher-taxes-top-tool">a tool by the Budget Lab at Yale</a>. Wealth tax estimates vary a lot, and courts could strike one down.</p>
            </details>
          </>
        )}
      </div>
      {rate <= 1 && (
        <table data-testid="payfor">
          <caption>{size === 'one' ? 'One person' : 'A family of 4'} with job insurance, a year</caption>
          <thead><tr><th scope="col">Pay</th><th scope="col">Paid now</th><th scope="col">New tax instead</th></tr></thead>
          <tbody>{PAY[size].map((pay) => (
            <tr key={pay}>
              <th scope="row">{usd(pay)}</th>
              <td><b>{share(now, pay)}</b><small>{about(now)}</small></td>
              <td><b className={tax(pay) > now ? 'hb-more' : 'hb-save'}>{share(tax(pay), pay)}</b><small>{about(tax(pay))}</small></td>
            </tr>
          ))}</tbody>
        </table>
      )}
      <p className="hb-fine" data-testid="rate">{rate > 1 ? <>Even taking <b>all {of}</b> wouldn't pay for Medicare for All with no copays.</> : <>This is for Medicare for All with no copays, in the scenario you picked. The new tax would be <b>{(rate * 100).toFixed(0)}% of {of}</b>, from work or investments.</>}</p>
      {rate > 0.3 && rate <= 1 && <p className="hb-fine">That's a high rate, because it comes on top of the income tax people pay now. Skipping less of each person's income would lower it.</p>}
      {rate <= 1 && <p className="hb-fine"><b>Some people would pay more.</b> With job insurance, that starts at about {usd(even)} in pay. It also includes some people who pay little for coverage now, such as retirees with a lot of investment income.</p>}
      <p className="hb-fine"><b>Your employer pays most of today's premium.</b> "Paid now" counts that money, plus what people typically pay for care. You only come out ahead by this much if your employer passes its savings on as higher pay.</p>
      {size === 'family' && skip > 0 && rate <= 1 && <p className="hb-fine">We assume two adults who earn the same, so the family skips {usd(free)}. If one person earned all {usd(example)}, the tax would be {about(tax(example, skip))} instead of {about(tax(example))}.</p>}
    </div>
  );
}
