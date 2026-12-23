/** The US beside one other country, a few plain measures at a time. */
import { useState } from 'react';
import { COUNTRIES, US, type Country } from '../data/healthcare';
import { Band, Choice, usd } from './parts';

const ROWS: { key: 'spend' | 'life' | 'skipped' | 'surgery'; name: string; show: (n: number) => string; max: number; note?: string }[] = [
  { key: 'spend', name: 'Healthcare spending per person', show: usd, max: 14775 },
  { key: 'life', name: 'Average length of life', show: (n) => `${n} years`, max: 100 },
  { key: 'skipped', name: 'Skipped care because of cost', show: (n) => `${n}%`, max: 100, note: 'For the US, this is people with insurance through a job.' },
  { key: 'surgery', name: 'Got non-emergency surgery within a month', show: (n) => `${n}%`, max: 100 },
];

export function Compare() {
  const [name, setName] = useState('Netherlands');
  const c = COUNTRIES.find((x) => x.name === name) as Country;
  return (
    <Band title="What do we get for the money?" lead="We spend more on healthcare than any other wealthy country. Pick a country to see what they do differently.">
      <Choice label="Compare the US with" value={name} options={COUNTRIES.map((x) => [x.name, x.name] as const)} onPick={setName} />
      <div className="hb-compare" aria-live="polite">
        <p className="hb-how"><b>How {c.name === 'Netherlands' || c.name === 'United Kingdom' ? `the ${c.name}` : c.name} does it.</b> {c.how}</p>
        {ROWS.map((r) => (
          <div className="hb-row" key={r.key}>
            <h3>{r.name}</h3>
            {[US, c].map((x, i) => {
              const v = x[r.key];
              return (
                <div className="hb-pair" key={x.name}>
                  <span>{x.name}</span>
                  <div>{v !== null && <i className={i ? 'hb-them' : 'hb-us'} style={{ width: `${(v / r.max) * 100}%` }} />}</div>
                  <b>{v === null ? 'No data' : r.show(v)}</b>
                </div>
              );
            })}
            {r.note && <p className="hb-fine">{r.note}</p>}
          </div>
        ))}
        <div className="hb-row"><h3>The most a patient usually pays for care in a year</h3><dl><div><dt>{US.name}</dt><dd>{US.limit}</dd></div><div><dt>{c.name}</dt><dd>{c.limit}</dd></div></dl></div>
      </div>
      <p className="hb-fine">Healthcare is only one reason people live longer in some places. Diet, guns, car crashes and drug overdoses matter too. Spending and length of life are for 2024, skipped care is 2026 and surgery is 2023.</p>
    </Band>
  );
}
