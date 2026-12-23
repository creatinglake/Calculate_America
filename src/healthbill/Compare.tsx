/** The US beside one other country, a few plain measures at a time. */
import { useState } from 'react';
import { COUNTRIES, NATION, US, type Country } from '../data/healthcare';
import { gap, typical, type Household, type Size } from '../model/healthBill';
import { Band, big, Choice, usd } from './parts';

const ROWS: { key: 'life' | 'skipped' | 'surgery'; name: string; show: (n: number) => string; max: number; note?: string }[] = [
  { key: 'life', name: 'Average length of life', show: (n) => `${n} years`, max: 100 },
  { key: 'skipped', name: 'Skipped care because of cost', show: (n) => `${n}%`, max: 100, note: 'For the US, this is people with insurance through a job.' },
  { key: 'surgery', name: 'Got non-emergency surgery within a month', show: (n) => `${n}%`, max: 100 },
];

function Pair({ rows }: { rows: { name: string; share: number | null; text: string }[] }) {
  return rows.map((x, i) => (
    <div className="hb-pair" key={x.name}>
      <span>{x.name}</span>
      <div>{x.share !== null && <i className={i ? 'hb-them' : 'hb-us'} style={{ width: `${x.share * 100}%` }} />}</div>
      <b>{x.text}</b>
    </div>
  ));
}

export function Compare({ home, set }: { home: Household; set: (h: Household) => void }) {
  const [name, setName] = useState('Netherlands');
  const c = COUNTRIES.find((x) => x.name === name) as Country;
  const the = c.name === 'Netherlands' || c.name === 'United Kingdom' ? `the ${c.name}` : c.name;
  const g = gap(c, home.size), n = home.size === 'one' ? 1 : 4, each = n === 1 ? 'per person' : 'per family of 4';
  return (
    <Band title="What do we get for the money?" lead="We spend more on healthcare than any other wealthy country. Pick a country to see what they do differently.">
      <Choice label="Compare the US with" value={name} options={COUNTRIES.map((x) => [x.name, x.name] as const)} onPick={setName} />
      <Choice<Size> label="Show the difference for" value={home.size} options={[['one', '1 person'], ['family', 'Family of 4']]} onPick={(s) => set(typical(home.coverage, s))} />
      <div className="hb-compare" aria-live="polite">
        <div className="hb-gap" data-testid="gap">
          <h3>If we spent only as much per person as {the}, we'd spend:</h3>
          <ul>
            <li><b>{usd(g.here)} less</b> {each}, every year</li>
            <li><b>{big(g.nation)} less</b> as a country, every year</li>
          </ul>
          <p className="hb-fine">This is the gap, not a promise. Much of it comes from higher prices in the US, so we'd have to bring those down too. Further down, you can see what each new system would cost at these countries' level, and what studies expect.</p>
        </div>
        <p className="hb-how"><b>How {the} does it.</b> {c.how}</p>
        <div className="hb-row"><h3>Healthcare spending {each}</h3>
          <Pair rows={[US, c].map((x) => ({ name: x.name, share: x.spend / US.spend, text: usd(x.spend * n) }))} /></div>
        <div className="hb-row"><h3>Healthcare spending for the whole US</h3>
          <Pair rows={[{ name: 'Today', share: 1, text: big(g.us) }, { name: 'At their rate', share: g.them / g.us, text: big(g.them) }]} /></div>
        {ROWS.map((r) => (
          <div className="hb-row" key={r.key}>
            <h3>{r.name}</h3>
            <Pair rows={[US, c].map((x) => { const v = x[r.key]; return { name: x.name, share: v === null ? null : v / r.max, text: v === null ? 'No data' : r.show(v) }; })} />
            {r.note && <p className="hb-fine">{r.note}</p>}
          </div>
        ))}
        <div className="hb-row"><h3>The most a patient usually pays for care in a year</h3><dl><div><dt>{US.name}</dt><dd>{US.limit}</dd></div><div><dt>{c.name}</dt><dd>{c.limit}</dd></div></dl></div>
      </div>
      <p className="hb-fine">Healthcare is only one reason people live longer in some places. Diet, guns, car crashes and drug overdoses matter too. Spending here is for 2024 and leaves out research and new buildings, so countries can be compared fairly. That's why the US total is lower than the {big(NATION.health)} at the top, which counts everything in 2025. Length of life is for 2024, skipped care is 2026 and surgery is 2023.</p>
    </Band>
  );
}
