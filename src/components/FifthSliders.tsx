/** "Make your own": six sliders, one for each fifth plus the top 1%. */
import { useId, useRef } from 'react';
import { FIFTH_KEYS, FIFTH_LIMITS, moveFifth, type FifthKey, type FifthShares } from '../engine';
import { pct } from '../ui/format';

const LABEL: Record<FifthKey, string> = {
  q1: 'Bottom 20%', q2: 'Second 20%', q3: 'Middle 20%', q4: 'Fourth 20%', q5: 'Rest of the top 20%', top1: 'Top 1%',
};

export function FifthSliders({ shares, today, onChange }: {
  shares: FifthShares; today: FifthShares; onChange: (s: FifthShares) => void;
}) {
  const id = useId();
  // Each drag is worked out from where it began, so sliding back undoes it.
  const start = useRef<{ key: FifthKey; shares: FifthShares } | null>(null);
  const begin = (key: FifthKey) => { start.current = { key, shares }; };
  const end = () => { start.current = null; };
  return (
    <div className="own">
      <p className="hint field">
        Give a group more and it comes from the top 1% first. Give it less and the top 1% gets it back.
      </p>
      {FIFTH_KEYS.map((k) => {
        const [lo, hi] = FIFTH_LIMITS[k];
        return (
          <div key={k} className="field">
            <div className="slider-row">
              <label htmlFor={`${id}-${k}`}>{LABEL[k]}</label>
              <output htmlFor={`${id}-${k}`} className="tabular">{pct(shares[k])} <small>today {pct(today[k])}</small></output>
            </div>
            <input id={`${id}-${k}`} type="range" min={Math.round(lo * 1000)} max={Math.round(hi * 1000)}
              value={Math.round(shares[k] * 1000)} aria-valuetext={`${pct(shares[k])} of all income`}
              onPointerDown={() => begin(k)} onPointerUp={end} onKeyDown={() => begin(k)} onKeyUp={end}
              onChange={(e) => {
                const from = start.current?.key === k ? start.current.shares : shares;
                onChange(moveFifth(from, k, Number(e.target.value) / 1000));
              }} />
          </div>
        );
      })}
      <p className="hint">
        A poorer group can't make more per person than a richer one, so a group you'd pass moves along with you. Slide the
        bottom 20% all the way right and everyone is equal.
      </p>
      <button type="button" className="own-reset" onClick={() => onChange(today)}>Start from today's split</button>
    </div>
  );
}
