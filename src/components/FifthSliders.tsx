/**
 * "Make your own": a slider for each fifth, and one for the top 1% inside the
 * top fifth. All share one scale, so equal shares line up.
 */
import { useId, useRef, type CSSProperties } from 'react';
import { FIFTH_LIMITS, moveFifth, SLIDER_KEYS, sliderShare, type FifthShares, type SliderKey } from '../engine';
import { pct } from '../ui/format';

const LABEL: Record<SliderKey, string> = {
  q1: 'Bottom 20%', q2: 'Second 20%', q3: 'Middle 20%', q4: 'Fourth 20%', top20: 'Top 20%', top1: 'Top 1%',
};
/** The right end of every slider. Today's top 20% gets a little over 60%. */
const SCALE = 0.7;
const at = (share: number) => Math.min(1, share / SCALE);

export function FifthSliders({ shares, today, onChange }: {
  shares: FifthShares; today: FifthShares; onChange: (s: FifthShares) => void;
}) {
  const id = useId();
  // Each drag is worked out from where it began, so sliding back undoes it.
  const start = useRef<{ key: SliderKey; shares: FifthShares } | null>(null);
  const begin = (key: SliderKey) => { start.current = { key, shares }; };
  const end = () => { start.current = null; };
  return (
    <div className="own shares">
      <p className="hint">
        Give a group more and it comes from the top 1% first. Give it less and the top 1% gets it back.
      </p>
      <p className="share-key" style={{ '--even': at(0.2) } as CSSProperties} aria-hidden><span>Equal share</span></p>
      {SLIDER_KEYS.map((k) => {
        const [lo, hi] = FIFTH_LIMITS[k];
        const v = sliderShare(shares, k);
        // The top 20%'s bar shows the top 1%'s part in the chart's color.
        const from = k === 'top20' ? v - shares.top1 : k === 'top1' ? -0.1 : v;
        const style = { '--v': at(v), '--from': at(from), '--max': hi > SCALE ? 1.1 : at(hi), '--even': at(k === 'top1' ? 0.01 : 0.2) } as CSSProperties;
        return (
          <div key={k} className={k === 'top1' ? 'field share-inside' : 'field'}>
            <div className="slider-row">
              <label htmlFor={`${id}-${k}`}>{LABEL[k]}{k === 'top1' && <small> (part of the top 20%)</small>}</label>
              <output htmlFor={`${id}-${k}`} className="tabular">{pct(v)} <small>today {pct(sliderShare(today, k))}</small></output>
            </div>
            <div className="share" data-top1={k === 'top1'} style={style}>
              <span className="share-even" aria-hidden />
              <input id={`${id}-${k}`} type="range" min={0} max={SCALE * 1000} aria-label={LABEL[k]}
                value={Math.round(v * 1000)} aria-valuetext={`${pct(v)} of all income`}
                onPointerDown={() => begin(k)} onPointerUp={end} onPointerCancel={end} onKeyDown={() => begin(k)} onKeyUp={end}
                onChange={(e) => {
                  const base = start.current?.key === k ? start.current.shares : shares;
                  onChange(moveFifth(base, k, Math.min(hi, Math.max(lo, Number(e.target.value) / 1000))));
                }} />
            </div>
          </div>
        );
      })}
      <p className="hint">
        A poorer group can't make more per person than a richer one, so a group you'd pass moves along with you. That's why the bottom
        20% stops at an equal share. Put it there and everyone is equal.
      </p>
      <button type="button" className="own-reset" onClick={() => onChange(today)}>Start from today's split</button>
    </div>
  );
}
