/** The first screen: the full cost of healthcare for a person or a family of 4, and who pays it. */
import type { ReactNode } from 'react';
import { AVERAGE, NATION } from '../data/healthcare';
import { direct, today, typical, withPay, type Coverage, type Household } from '../model/healthBill';
import { about, big, Money, Who, usd } from './parts';

const NOTE: Record<Coverage, ReactNode> = {
  average: "This is everything the US spent on healthcare in 2025, split evenly among everyone. It's more than a typical family's own care costs, because it includes older and very sick people, and things like public health, research and new hospitals.",
  job: <>The employer's part is money they spend to employ you, so most economists see it as part of your pay. Taxpayers help here too. Job insurance isn't taxed, which will cost the federal government about $3,900 a year for each person covered, on average, <a href="https://www.benefitspro.com/2026/05/12/federal-government-might-face-a-72t-bill-for-employer-health-subsidies/">through 2036</a>.</>,
  own: 'This is the full price of a standard marketplace plan for 40-year-old adults. A tax credit pays part of it for people with low and middle incomes. The more you earn, the less taxpayers cover, and above about $63,000 for one person or $129,000 for a family of 4, you pay it all.',
  medicare: 'Workers and other taxpayers cover most of the cost. People on Medicare paid into it while they worked.',
  medicaid: 'Federal and state taxes pay almost all of the cost. Most people on Medicaid pay little or nothing.',
  none: 'People without insurance get about half as much care as people with it. Hospitals, charities and taxpayers cover most of what they do get. These are 2013 figures, raised to match the growth in health spending since then.',
};

export function YourBill({ home, set }: { home: Household; set: (h: Household) => void }) {
  const bill = today(home), c = home.coverage;
  const others = c === 'none' ? 'Hospitals, charities and taxpayers' : c === 'average' ? 'Taxpayers and other sources' : 'Taxpayers';
  const shown = ([
    ['you', c === 'job' ? 'Taken from your paycheck' : c === 'average' ? 'Premiums, from people and employers' : 'Premiums you pay', home.you],
    ['employer', 'Your employer', home.employer],
    ['atCare', c === 'average' ? 'What people pay for care' : 'What you pay for care', home.atCare],
    ['others', others, home.others],
  ] as const).filter(([, , n]) => n > 0);
  const people = home.size === 'one' ? 'one person' : c === 'medicare' ? 'a couple' : 'a family of 4';
  return (
    <section className="hb-band hb-pale hb-first">
      <div className="hb-in">
        <div className="hb-ask">
          <h1>What does healthcare really cost?</h1>
          <p className="hb-lead">See what we pay now, what we might pay under other systems, and how each one would affect your bottom line.</p>
          <p className="hb-total"><b>{big(NATION.health)}</b> is what the whole US spent on healthcare in 2025.</p>
          <Who home={home} set={set} />
        </div>
        <div className="hb-card" aria-live="polite">
          <p className="hb-label">{c === 'average' ? `${home.size === 'one' ? "One person's share" : 'Four equal shares'} of all US health spending` : `Full cost of ${c === 'none' ? 'care' : 'coverage and care'} for ${people}`}</p>
          <p className="hb-big" data-testid="bill">{usd(bill.total)}<small> a year</small></p>
          <div className="hb-bar hb-tall" aria-hidden>{shown.map(([k, , n]) => <i key={k} className={`hb-${k}`} style={{ width: `${(n / bill.total) * 100}%` }} />)}</div>
          <ul className="hb-lines">{shown.map(([k, name, n]) => <li key={k}><i className={`hb-${k}`} />{name}<b>{usd(n)}</b></li>)}</ul>
          {home.others > 0 && c !== 'average' && <p><b>{direct(bill) > 0 ? `You pay ${usd(direct(bill))} of it yourself.` : 'You pay nothing yourself.'}</b></p>}
          <p className="hb-note">{NOTE[c]}</p>
          {c === 'average' && home.size === 'family' && <p className="hb-note">For a typical working-age family of 4, coverage and care cost about {about(today(typical('own', 'family')).total)} to {about(today(typical('job', 'family')).total)} a year. Pick a kind of coverage to see it.</p>}
          {c !== 'average' && (
            <details>
              <summary>Use your own numbers</summary>
              <div className="hb-fields">
                <Money label="Household pay from work in a year" value={home.pay} onChange={(n) => set(withPay(home, n))} />
                <Money label="Premiums you pay in a year" value={home.you} onChange={(n) => set({ ...home, you: n, others: c === 'own' ? Math.max(0, AVERAGE.benchmark[home.size] - n) : home.others })} />
                {c === 'job' && <Money label="What your employer pays" value={home.employer} onChange={(n) => set({ ...home, employer: n })} />}
                <Money label="What you pay for care in a year" value={home.atCare} onChange={(n) => set({ ...home, atCare: n })} />
              </div>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
