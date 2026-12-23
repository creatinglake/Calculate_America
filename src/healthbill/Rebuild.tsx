/** Four ways to rebuild the system, and what each could cost this household. */
import { useState } from 'react';
import { payCharge, planPremium, savings, studyRange, today, type Household, type System } from '../model/healthBill';
import { about, Band, BillBar, BillKey, Choice } from './parts';

const OPTIONS: { id: System; name: string; like: string; what: string; good: string; hard: string }[] = [
  { id: 'fix', name: 'Fix what we have', like: 'The US today, with changes', what: 'Keep today\'s insurance. Lower the most you can pay in a year, and limit the prices hospitals and drug companies charge.', good: 'The smallest change. Most people keep their plan.', hard: 'Some people stay uninsured, and you can still lose job insurance when you\'re sick.' },
  { id: 'plans', name: 'Everyone gets a private plan', like: 'Like the Netherlands and Switzerland', what: 'Everyone chooses a private plan, with or without a job. Insurers must take everyone. Half is paid by premiums and half by a charge on pay.', good: 'Everyone is covered, and you can switch insurers.', hard: 'Premiums are still a big bill, so many families need help paying.' },
  { id: 'copays', name: 'Medicare for All, small copays', like: 'Like Taiwan', what: 'One public plan covers everyone. A charge on pay replaces premiums. You pay a small amount for most visits, up to a low yearly limit.', good: 'Everyone is covered, with one set of rules and no premiums.', hard: 'Taxes go up, and most private insurance ends.' },
  { id: 'free', name: 'Medicare for All, no copays', like: 'Like Canada and the UK, but covering more', what: 'One public plan covers everyone, and you pay nothing when you get care.', good: 'Cost never keeps anyone from seeing a doctor.', hard: 'The biggest tax increase. People would use more care, so waits could grow.' },
];
/** "Studies range from saving $18,000 to saving $3,300." */
function range(best: number, worst: number): string | null {
  if (about(Math.abs(best)) === about(Math.abs(worst)) && best * worst >= 0) return null;
  const say = (n: number) => (about(Math.abs(n)) === about(0) ? 'no change' : n < 0 ? `paying ${about(-n)} more` : `saving ${about(n)}`);
  return `The range is from ${say(best)} to ${say(worst)}.`;
}

export function Rebuild({ home }: { home: Household }) {
  const [skip, setSkip] = useState<'all' | 'skip'>('all');
  const now = today(home), skipping = skip === 'skip';
  const bills = OPTIONS.map((o) => ({ ...o, ...savings(o.id, home, skipping) }));
  const max = Math.max(now.total, ...bills.map((b) => b.bill.total), 1);
  const change = studyRange('free').mid;
  const rate = (s: System) => `${(payCharge(s, change, skipping) * 100).toFixed(0)}%`;
  return (
    <Band id="rebuild" title="How could we rebuild it, and what would you save?" lead={home.pay > 0 ? <>Here are four ways to do it, worked out for your household with <b>{about(home.pay)}</b> a year in pay. You can change that in "Use your own numbers" at the top.</> : 'Here are four ways to do it, worked out for a household with no pay from work.'}>
      <Choice label="Who pays the new charge on pay?" value={skip} options={[['all', 'Same share of all pay'], ['skip', 'Skip the first $30,000 per worker']]} onPick={setSkip} />
      <BillKey />
      <div className="hb-now"><div className="hb-top"><h3>Today</h3><p className="hb-cost">{about(now.total)}<small> a year</small></p></div><BillBar bill={now} max={max} /></div>
      <ul className="hb-options" aria-live="polite">
        {bills.map((o) => {
          // A difference under 1% is too small to call.
          const saved = Math.abs(o.saved) < Math.max(100, now.total * 0.01) ? 0 : o.saved;
          const small = range(o.best, o.worst);
          return (
            <li key={o.id} data-testid={o.id}>
              <div className="hb-top"><div><h3>{o.name}</h3><p className="hb-fine">{o.like}</p></div><p className="hb-cost">{about(o.bill.total)}<small> a year</small></p></div>
              <BillBar bill={o.bill} max={max} />
              <p className={`hb-diff ${saved > 0 ? 'hb-save' : saved < 0 ? 'hb-more' : ''}`}>{saved > 0 ? `You'd save ${about(saved)} a year` : saved < 0 ? `You'd pay ${about(-saved)} more a year` : 'About the same as today'}</p>
              {small && <p className="hb-fine hb-range">{small}</p>}
              <p>{o.what}</p>
              <p><b>Upside:</b> {o.good}</p>
              <p><b>Downside:</b> {o.hard}</p>
            </li>
          );
        })}
      </ul>
      <p className="hb-pull">Who pays matters as much as which system we pick. Try both ways of charging above.</p>
      {home.coverage === 'job' && <p>Much of what you'd save is money your employer spends now. You'd only see it if your employer passed it on as higher pay. Economists expect that over time, but it isn't guaranteed.</p>}
      {home.coverage === 'none' && <p>You'd be paying for something you don't have now: full coverage. The first option leaves you uninsured.</p>}
      {home.coverage === 'own' && <p>Your cost today is low if a tax credit covers part of your premium. Other taxpayers pay that part.</p>}
      <details><summary>How we worked this out</summary>
        <p>In 2025, Americans and their employers spent about $1.77 trillion on private insurance and $588 billion directly on care. People on Medicare paid another $172 billion in premiums. A new system would have to raise what those payments cover now, plus or minus any change in total spending.</p>
        <p>Studies of Medicare for All found that total spending could change by anything from {Math.round(-studyRange('free').low * 100)}% less to {Math.round(studyRange('free').high * 100)}% more. We use the middle, {(change * 100).toFixed(1)}% more, for the main number. We didn't find a study of the private plan option, so we use the same range there. For fixing what we have, we use the Urban Institute's range for smaller changes, from no increase to 1.1% more.</p>
        <p>For Medicare for All with no copays, that takes a charge of {rate('free')} of {skipping ? 'pay above $30,000 per worker' : 'all pay'}. With small copays it's {rate('copays')}. We assume small copays are a third of what people pay for care now. For private plans, we assume you pay half of today's costs for care, a premium of about {about(planPremium(change))} for each adult not on Medicare or Medicaid, and a charge of {rate('plans')}. Countries that do this help people with lower incomes pay the premium. We leave that help out.</p>
        <p>In the first option, a lower yearly limit moves some costs from care into premiums, so the average bill only falls if prices fall across the board. The studies we used didn't test limits that broad. We treat the charge the way premiums work now, before income tax. Taxes that already pay for Medicare and Medicaid don't change. A family counts as two working adults. This is a rough guide, not a forecast.</p>
      </details>
    </Band>
  );
}
