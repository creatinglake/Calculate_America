/** The first screen: what one household's healthcare costs today, and who pays it. */
import { COVERAGE, today, typical, type Coverage, type Household, type Size } from '../model/healthBill';
import { Choice, usd } from './parts';

const COVER: Record<Coverage, string> = { job: 'Through a job', own: 'I buy my own', medicare: 'Medicare', medicaid: 'Medicaid', none: 'None' };
const NOTE: Record<Coverage, string> = {
  job: 'Your employer\'s part is money they spend to employ you. Most economists see it as part of your pay.',
  own: 'This is the average after tax credits. If you don\'t get a credit, you likely pay much more, so put in your own number.',
  medicare: 'Your taxes helped pay for Medicare while you worked. This is what people on Medicare still pay themselves.',
  medicaid: 'Most people on Medicaid pay little or nothing. Taxes cover the cost. If you do pay something, put it in below.',
  none: 'This is the national average for care. Without insurance, one hospital stay could cost far more.',
};

export function YourBill({ home, set }: { home: Household; set: (h: Household) => void }) {
  const bill = today(home);
  const parts = [
    ['you', home.coverage === 'job' ? 'Taken from your paycheck' : 'Your premiums', home.you],
    ['employer', 'Paid by your employer', home.employer],
    ['atCare', 'At the doctor, hospital and pharmacy', home.atCare],
  ] as const;
  const shown = parts.filter(([, , n]) => n > 0);
  const field = (key: 'you' | 'employer' | 'atCare' | 'pay', label: string) => (
    <label key={key}>{label}
      <span><b aria-hidden>$</b><input inputMode="numeric" value={home[key].toLocaleString('en-US')} onChange={(e) => set({ ...home, [key]: Math.min(9_999_999, Number(e.target.value.replace(/\D/g, ''))) })} /></span>
    </label>
  );
  return (
    <section className="hb-band hb-pale hb-first">
      <div className="hb-in">
        <div className="hb-ask">
          <h1>What does your healthcare really cost?</h1>
          <Choice label="How are you covered?" value={home.coverage} options={COVERAGE.map((c) => [c, COVER[c]] as const)} onPick={(c) => set(typical(c, home.size))} />
          <Choice<Size> label="Who is it for?" value={home.size} options={[['one', 'Just me'], ['family', 'My family of four']]} onPick={(s) => set(typical(home.coverage, s))} />
        </div>
        <div className="hb-card" aria-live="polite">
          <p className="hb-label">Your health bill, on average</p>
          <p className="hb-big" data-testid="bill">{usd(bill.total)}<small> a year</small></p>
          {shown.length > 0 && (
            <>
              <div className="hb-bar hb-tall" aria-hidden>{shown.map(([k, , n]) => <i key={k} className={`hb-${k}`} style={{ width: `${(n / bill.total) * 100}%` }} />)}</div>
              <ul className="hb-lines">{shown.map(([k, name, n]) => <li key={k}><i className={`hb-${k}`} />{name}<b>{usd(n)}</b></li>)}</ul>
            </>
          )}
          <p className="hb-note">{NOTE[home.coverage]}</p>
          <details>
            <summary>Use your own numbers</summary>
            <div className="hb-fields">
              {field('you', 'Premiums you pay in a year')}
              {home.coverage === 'job' && field('employer', 'What your employer pays')}
              {field('atCare', 'What you pay for care in a year')}
              {field('pay', 'Your household\'s yearly pay from work')}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
