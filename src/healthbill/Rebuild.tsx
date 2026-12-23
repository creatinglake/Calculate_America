/** Four ways to rebuild the system: the full cost, who pays, and what this household would save. */
import { useState, type ReactNode } from 'react';
import { changeFor, direct, nation, payCharge, planPremium, savings, today, typical, withPay, type Coverage, type Household, type Scenario, type System, type Tax } from '../model/healthBill';
import { AVERAGE, NATION, STUDIES } from '../data/healthcare';
import { PayFor } from './PayFor';
import { about, Band, big, BillBar, BillKey, Money, Who } from './parts';

const OPTIONS: { id: System; name: string; like: string; what: string; good: string; hard: string }[] = [
  { id: 'fix', name: 'Fix what we have', like: 'The US today, with changes', what: 'Keep today\'s insurance. Lower the most you can pay in a year, and limit the prices hospitals and drug companies charge.', good: 'The smallest change. Most people keep their plan.', hard: 'Some people stay uninsured, and you can still lose job insurance when you\'re sick.' },
  { id: 'plans', name: 'Everyone gets a private plan', like: 'Like the Netherlands and Switzerland', what: 'Everyone chooses a private plan, with or without a job. Insurers must take everyone. Half is paid by premiums and half by a new tax.', good: 'Everyone is covered, and you can switch insurers.', hard: 'Premiums are still a big bill, so many families need help paying.' },
  { id: 'copays', name: 'Medicare for All, small copays', like: 'Like Taiwan', what: 'One public plan covers everyone. A new tax replaces premiums. You pay a small amount for most visits, up to a low yearly limit.', good: 'Everyone is covered, with one set of rules and no premiums.', hard: 'Taxes go up, and most private insurance ends.' },
  { id: 'free', name: 'Medicare for All, no copays', like: 'Like Canada and the UK, but covering more', what: 'One public plan covers everyone, and you pay nothing when you get care.', good: 'Cost never keeps anyone from seeing a doctor.', hard: 'The biggest tax increase. People would use more care, so waits could grow.' },
];
/** "Studies range from saving $18,000 to saving $3,300." */
function range(best: number, worst: number): string | null {
  if (about(Math.abs(best)) === about(Math.abs(worst)) && best * worst >= 0) return null;
  const say = (n: number) => (about(Math.abs(n)) === about(0) ? 'no change' : n < 0 ? `paying ${about(-n)} more` : `saving ${about(n)}`);
  return `The range is from ${say(best)} to ${say(worst)}.`;
}

const NOTE: Record<Exclude<Coverage, 'average'>, ReactNode> = {
  job: <>The employer's part is money they spend to employ you, so most economists see it as part of your pay. Taxpayers help here too. Job insurance isn't taxed, which will cost the federal government about $3,900 a year for each person covered, on average, <a href="https://www.benefitspro.com/2026/05/12/federal-government-might-face-a-72t-bill-for-employer-health-subsidies/">through 2036</a>.</>,
  own: 'This is the full price of a standard marketplace plan for 40-year-old adults. A tax credit pays part of it for people with low and middle incomes. The more you earn, the less taxpayers cover, and above about $63,000 for one person or $129,000 for a family of 4, you pay it all.',
  medicare: 'Workers and other taxpayers cover most of the cost. People on Medicare paid into it while they worked.',
  medicaid: 'Federal and state taxes pay almost all of the cost. Most people on Medicaid pay little or nothing.',
  none: 'People without insurance get about half as much care as people with it. Hospitals, charities and taxpayers cover most of what they do get. These are 2013 figures, raised to match the growth in health spending since then.',
};

/** Where a card's numbers come from. */
function basis(system: System, scenario: Scenario): string {
  if (system === 'fix') return 'Based on the Urban Institute\'s study of smaller changes.';
  const study = STUDIES.find((x) => x.id === scenario);
  if (scenario === 'match') {
    return { plans: 'Based on what the Netherlands and Switzerland spend.', copays: 'Based on what the six countries above spend.', free: 'Based on what Canada and the UK spend. This plan would cover more than theirs, so it could cost more.' }[system];
  }
  if (system === 'plans') return 'Medicare for All studies don\'t cover this one. This is from the Urban Institute\'s study of covering everyone with a choice of private or public plans.';
  if (!study) return 'Based on all the Medicare for All studies in the list.';
  if (system === 'copays' && !study.copays) return 'This study tested a plan with no copays. Small copays could bring the total down a bit.';
  if (system === 'free' && study.copays) return 'This study tested a plan with some copays and fewer benefits. With no copays, the total would likely be higher.';
  return 'Based on this study.';
}
const SCENARIOS: readonly (readonly [Scenario, string, string])[] = [
  ['match', 'What other countries spend', 'If our costs came down to their level'],
  ...STUDIES.map((x) => [x.id, `${x.name}, ${x.year}`, x.by] as const),
  ['studies', 'The middle of all the studies', 'Halfway between the lowest and the highest'],
];
const nationChange = (bn: number) => (Math.abs(bn) < 5 ? 'no change' : `${big(Math.abs(bn))} ${bn < 0 ? 'less' : 'more'}`);

export function Rebuild({ home, set }: { home: Household; set: (h: Household) => void }) {
  const [tax, setTax] = useState<Tax>({ skip: 30000, invest: true, wealthy: 'some' }), [scenario, setScenario] = useState<Scenario>('match');
  const match = scenario === 'match', { skip, invest } = tax;
  const now = today(home), nowDirect = direct(now), average = home.coverage === 'average';
  const bills = OPTIONS.map((o) => ({ ...o, ...savings(o.id, home, scenario, tax) }));
  const max = Math.max(now.total, ...bills.map((b) => Math.max(b.bill.total, direct(b.bill) + b.bill.others)));
  const studies = changeFor('free', 'studies'), charge = (s: System) => { const c = changeFor(s, scenario); return payCharge(s, c.mid, tax, c.shared); };
  const rate = (s: System) => `${(charge(s) * 100).toFixed(0)}%`, plans = changeFor('plans', scenario);
  const of = `${skip ? '' : 'all '}${invest ? 'income' : 'pay'}${skip ? ` above ${about(skip)}` : ''}`;
  const ofPay = (n: number) => (average || !home.pay ? '' : `, or ${Math.round((n / (home.pay + home.invest)) * 100)}% of ${home.invest ? 'income' : 'pay'}`);
  const you = average ? 'People and employers' : home.coverage === 'job' ? 'You and your employer' : 'You';
  return (
    <Band id="rebuild" title="How could we rebuild it, and what would you save?" lead="Here are four ways to do it. Each one shows the full cost, who pays, and what would change for you and for the whole country.">
      <Who home={home} set={set} />
      {!average && (
        <details>
          <summary>Use your own numbers</summary>
          <div className="hb-fields">
            <Money label="Household pay from work in a year" value={home.pay} onChange={(n) => set(withPay(home, n))} />
            <Money label="Income from investments in a year" value={home.invest} onChange={(n) => set({ ...home, invest: n })} />
            <Money label="Premiums you pay in a year" value={home.you} onChange={(n) => set({ ...home, you: n, others: home.coverage === 'own' ? Math.max(0, AVERAGE.benchmark[home.size] - n) : home.others })} />
            {home.coverage === 'job' && <Money label="What your employer pays" value={home.employer} onChange={(n) => set({ ...home, employer: n })} />}
            <Money label="What you pay for care in a year" value={home.atCare} onChange={(n) => set({ ...home, atCare: n })} />
          </div>
        </details>
      )}
      <div className="hb-costs">
        <h3>How much could we save? Pick a scenario.</h3>
        <p className="hb-note">These are for Medicare for All with no copays, compared with today. The four options below follow the one you pick.</p>
        <div className="hb-scenes" role="group" aria-label="Scenario">
          {SCENARIOS.map(([id, name, by]) => {
            const n = nation('free', id).change, each = savings('free', typical('average', home.size), id).saved;
            const flat = Math.abs(n) < NATION.health * 0.01;
            return (
              <button key={id} type="button" aria-pressed={id === scenario} onClick={() => setScenario(id)}>
                <span>{name}<small>{by}</small></span>
                <span><b className={flat ? '' : n < 0 ? 'hb-save' : 'hb-more'}>{flat ? 'About the same' : nationChange(n)}</b>{!flat && <small>{about(Math.abs(each))} {each > 0 ? 'less' : 'more'} {home.size === 'one' ? 'per person' : 'per 4 people'}</small>}</span>
              </button>
            );
          })}
        </div>
        <p className="hb-note">{match
          ? 'Reaching other countries\' level would mean paying hospitals, drug companies and many doctors less, and it would likely take years.'
          : 'Studies look at changing how the US pays for care. They disagree mostly about how much we\'d pay doctors, hospitals and drug companies, and how much more care people would use.'}</p>
      </div>
      <PayFor size={home.size} scenario={scenario} tax={tax} setTax={setTax} />
      <BillKey />
      <div className="hb-now" data-testid="today"><div className="hb-top"><h3>Today</h3><p className="hb-cost">{about(now.total)}<small> full cost</small></p></div><BillBar bill={now} max={max} /><p>{you} pay <b>{about(nowDirect)}</b> of it directly{ofPay(nowDirect)}.</p><p>The whole country spends <b>{big(NATION.health)}</b> a year.</p>
        {home.coverage !== 'average' && <p className="hb-note">This counts only this household's own coverage and care, so it's not the same as an equal share of all US spending. {NOTE[home.coverage]}</p>}</div>
      <ul className="hb-options" aria-live="polite">
        {bills.map((o) => {
          // A difference under 1% is too small to call.
          const saved = Math.abs(o.saved) < Math.max(100, now.total * 0.01) ? 0 : o.saved;
          const small = range(o.best, o.worst), extra = direct(o.bill) - o.bill.total, all = nation(o.id, scenario);
          return (
            <li key={o.id} data-testid={o.id}>
              <div className="hb-top"><div><h3>{o.name}</h3><p className="hb-fine">{o.like}</p></div><p className="hb-cost">{about(o.bill.total)}<small> full cost</small></p></div>
              <BillBar bill={o.bill} max={max} />
              <p>{you} would pay <b>{about(direct(o.bill))}</b> directly{ofPay(direct(o.bill))}.</p>
              <div><p className={`hb-diff ${saved > 0 ? 'hb-save' : saved < 0 ? 'hb-more' : ''}`}>{saved > 0 ? `${average ? 'The full cost drops' : 'That saves'} ${about(saved)} a year` : saved < 0 ? `${average ? 'The full cost rises' : 'That\'s'} ${about(-saved)}${average ? '' : ' more'} a year` : 'About the same as today'}</p>
                {small && <p className="hb-fine">{small}</p>}
                {o.id !== 'fix' && !average && home.pay > 0 && skip > 0 && o.bill.levy === 0 && <p className="hb-fine">This income is all below what's skipped, so there's no new tax to pay.</p>}
                {extra > 100 && <p className="hb-fine">About {about(extra)} of this helps pay for other people's care.</p>}</div>
              <div><p>The whole country would spend <b>{big(all.total)}</b> a year, {Math.abs(all.change) < NATION.health * 0.01 ? 'about the same as today' : <>about <b>{nationChange(all.change)}</b> than today</>}.</p>
                <p className="hb-fine">{nationChange(all.best) !== nationChange(all.worst) && `The range is from ${nationChange(all.best)} to ${nationChange(all.worst)}. `}{basis(o.id, scenario)}</p></div>
              <p>{o.what}</p>
              <p><b>Upside:</b> {o.good}</p>
              <p><b>Downside:</b> {o.hard}</p>
            </li>
          );
        })}
      </ul>
      <p className="hb-pull">{average ? (match ? 'A new system saves the most if it also brings down what we pay for care.' : 'The studies don\'t agree on the total. But the three new systems would all cover everyone, and change who pays.') : 'Who pays matters as much as which system we pick. Move the slider to see.'}</p>
      {home.coverage === 'job' && <p>Much of what you'd save is money your employer spends now. You'd only see it if your employer passed it on as higher pay. Economists expect that over time, but it isn't guaranteed.</p>}
      {home.coverage === 'none' && <p>You'd be paying for something you don't have now: full coverage. The full cost goes up because people use about twice as much care once they're insured. The first option leaves you uninsured.</p>}
      {home.coverage === 'own' && <p>Today, a tax credit may cover part of your premium. Under a new system, that money helps pay for everyone.</p>}
      <details><summary>How we worked this out</summary>
        <p>In 2025, Americans and their employers spent about $1.77 trillion on private insurance and $588 billion directly on care. People on Medicare paid another $172 billion in premiums. Tax credits already cover about $100 billion of the insurance cost. A new system would have to raise the rest, plus or minus any change in total spending.</p>
        <p>When costs come down to what other countries spend, we take the same dollar gaps shown in the country comparison and use the middle of them. We assume the savings are shared evenly by families, employers and taxpayers.</p>
        <p>Studies of Medicare for All found that total spending could change by anything from {Math.round(-studies.low * 100)}% less to {Math.round(studies.high * 100)}% more. We apply each study's percentage to 2025 spending. The middle scenario is halfway between the lowest and the highest. For the private plan option, we use two Urban Institute plans that cover everyone, which lowered spending by less than 1%. In those, many people keep insurance through a job. For fixing what we have, we always use the Urban Institute's range for smaller changes, from no increase to 1.1% more.</p>
        <p>For Medicare for All with no copays, that takes a tax of {rate('free')} on {of}. With small copays it's {rate('copays')}. We assume small copays are a third of what people pay for care now. For private plans, we assume you pay half of today's costs for care, a premium of about {about(planPremium(plans.mid, plans.shared))} for each adult not on Medicare or Medicaid, and a tax of {rate('plans')}. Countries that do this help people with lower incomes pay the premium. We leave that help out.</p>
        <p>The amounts from the wealthy come from a tool by the Budget Lab at Yale. It scores the taxes as one bundle, after people avoid some of them and the pieces overlap. We scaled its ten-year totals to the size of the 2025 economy. It doesn't know about our new tax, so the two together could raise somewhat less. Estimates for a wealth tax vary a lot, and courts could strike one down. The cards don't add these taxes to your own numbers.</p>
        <p>In the first option, a lower yearly limit moves some costs from care into premiums, so the average bill only falls if prices fall across the board. The studies we used didn't test limits that broad. We treat the new tax the way premiums work now, before income tax. Taxes that already pay for healthcare don't change. A family of 4 counts as two adults who earn the same amount. Investment income means interest, dividends and profits from selling investments, about $1.76 trillion on 2023 tax returns. We didn't raise it to 2025, because those profits swing a lot from year to year. When the tax on those profits goes up, people sell less, so it raises less money and brings in less of today's tax. We count both, using research that puts the most money at a total rate of about 38% to 47%. We use the middle. If profits are also taxed at death, people have less reason to hold on, so we count a smaller drop. We leave out business owners' profits. Taxing those too would lower the rate. This is a rough guide, not a forecast.</p>
      </details>
    </Band>
  );
}
