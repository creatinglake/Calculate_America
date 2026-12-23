/** How a new system would be paid for: the tax, always next to what people pay today. */
import { INVESTORS, NATION } from '../data/healthcare';
import { ADULTS, brings, changeFor, direct, owed, payCharge, today, typical, type Scenario, type Size, type Tax } from '../model/healthBill';
import { about, usd } from './parts';

const PAY: Record<Size, readonly number[]> = { one: [40000, 75000, 100000, 200000, 500000], family: [60000, 100000, 150000, 300000, 600000] };
const share = (n: number, pay: number) => { const p = (n / pay) * 100; return p > 0 && p < 1 ? 'under 1%' : `${Math.round(p)}%`; };

export function PayFor({ size, scenario, tax: plan, setTax }: { size: Size; scenario: Scenario; tax: Tax; setTax: (t: Tax) => void }) {
  const { skip, invest, extra } = plan, c = changeFor('free', scenario), rate = payCharge('free', c.mid, plan, c.shared);
  const without = payCharge('free', c.mid, { ...plan, extra: 0 }, c.shared), points = (without - rate) * 100;
  const more = brings(rate, plan) - brings(rate, { ...plan, extra: 0 });
  const whole = (n: number) => `${Math.round(n * 100)}%`, rich = 1000000;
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
      <button type="button" aria-pressed={invest} onClick={() => setTax({ ...plan, invest: !invest })}><i aria-hidden />Tax investment income too</button>
      {invest && (
        <>
          <label>
            <span>Extra tax on investment income over {usd(INVESTORS.line)} a year: <b>+{whole(extra)}</b></span>
            <input type="range" min="0" max="20" step="1" value={Math.round(extra * 100)} aria-valuetext={`${whole(extra)} extra`} onChange={(e) => setTax({ ...plan, extra: Number(e.target.value) / 100 })} />
            <span className="hb-ends" aria-hidden><span>No extra</span><span>+20%</span></span>
          </label>
          {extra > 0 && rate <= 1 && (
            <div data-testid="extra">
              <p>Only the part over {usd(INVESTORS.line)} pays the extra. That part would pay <b>{whole(rate)} + {whole(extra)} = {whole(rate + extra)}</b>, on top of the taxes investors already pay. The top federal rate on long-term profits is 23.8% today.</p>
              <p className="hb-fine">Someone with {usd(rich)} a year from investments would pay about {about(owed(rate, 0, rich, 1, plan))} in new tax. {more >= 5
                ? <>The extra would raise about ${Math.round(more)} billion a year and lower the main rate by {points < 0.1 ? 'less than 0.1' : `about ${points.toFixed(1)}`} points. That's an estimate. It's small because people sell fewer investments when the tax goes up.</>
                : <>At a rate this high, the extra would raise little or no money, because people would sell fewer investments.</>}</p>
            </div>
          )}
        </>
      )}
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
      <p className="hb-fine" data-testid="rate">{rate > 1 ? <>Even taking <b>all {of}</b> wouldn't pay for Medicare for All with no copays.</> : <>This is for Medicare for All with no copays, in the scenario you picked. The tax would be <b>{(rate * 100).toFixed(0)}% of {of}</b>.</>}</p>
      {rate > 0.3 && rate <= 1 && <p className="hb-fine">That's a high rate, because it comes on top of the income tax people pay now. Skipping less of each person's income would lower it.</p>}
      {rate <= 1 && <p className="hb-fine"><b>Some people would pay more.</b> With job insurance, that starts at about {usd(even)} in pay. It also includes some people who pay little for coverage now, such as retirees with a lot of investment income.</p>}
      <p className="hb-fine"><b>Your employer pays most of today's premium.</b> "Paid now" counts that money, plus what people typically pay for care. You only come out ahead by this much if your employer passes its savings on as higher pay.</p>
      {size === 'family' && skip > 0 && rate <= 1 && <p className="hb-fine">We assume two adults who earn the same, so the family skips {usd(free)}. If one person earned all {usd(example)}, the tax would be {about(tax(example, skip))} instead of {about(tax(example))}.</p>}
    </div>
  );
}
