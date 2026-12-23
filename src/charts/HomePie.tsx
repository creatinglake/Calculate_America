/** The home page's pie: who gets the country's income, today or in 1963. */
import { useEffect, useRef, useState } from 'react';
import { PIE, PIE_YEAR } from '../data/homeFigures';

const NAMES = ['Bottom 20%', 'Second 20%', 'Middle 20%', 'Fourth 20%', 'Top 20%'];
const FILL = ['#f2b84b', '#8fb58c', '#7fa3c2', '#e08a62', '#c2452f'];
const R = 172, CX = 178, CY = 190;
const at = (a: number, r: number) => [CX + Math.sin(a) * r, CY - Math.cos(a) * r] as const;
type Year = keyof typeof PIE;

export function HomePie() {
  const [year, setYear] = useState<Year>('today');
  const [shown, setShown] = useState<readonly number[]>(PIE.today);
  const latest = useRef(shown);
  latest.current = shown;

  useEffect(() => {
    const from = latest.current, to = PIE[year];
    if (from === to) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(to);
    let frame = 0, start: number | null = null;
    const step = (t: number) => {
      start ??= t;
      const k = Math.min(1, (t - start) / 600), e = 1 - (1 - k) ** 3;
      setShown(k < 1 ? from.map((f, i) => f + (to[i]! - f) * e) : to);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [year]);

  const sum = shown.reduce((a, b) => a + b, 0);
  let angle = 0, labelY = 0;
  const slices = shown.map((share, i) => {
    const a = angle, b = a + (share / sum) * 2 * Math.PI, mid = (a + b) / 2;
    angle = b;
    const [x1, y1] = at(a, R), [x2, y2] = at(b, R), [ex, ey] = at(mid, R), [tx, ty] = at(mid, 84);
    const slice = (
      <path
        d={`M${CX} ${CY}L${x1} ${y1}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x2} ${y2}Z`}
        fill={FILL[i]} stroke="#fffdf8" strokeWidth="4" strokeLinejoin="round"
      />
    );
    if (i === 4) {
      return (
        <g key={NAMES[i]}>
          {slice}
          <text x={tx} y={ty + 4} textAnchor="middle" fill="#fff" fontSize="58" fontWeight="800">{Math.round(share)}%</text>
          <text x={tx} y={ty + 34} textAnchor="middle" fill="#fff" fontSize="21" fontWeight="600">to the top 20%</text>
        </g>
      );
    }
    // Labels sit in a column beside the pie, at least a line apart.
    labelY = Math.max(ey, i ? labelY + 34 : 16);
    return (
      <g key={NAMES[i]}>
        {slice}
        <path d={`M${ex} ${ey}L352 ${labelY}`} stroke="#a08a63" strokeWidth="1.5" fill="none" />
        <text x="360" y={labelY + 7} fill="#1f2f42" fontSize="20"><tspan fontWeight="800">{Math.round(share)}%</tspan> {NAMES[i]}</text>
      </g>
    );
  });

  const when = year === 'today' ? PIE_YEAR : 1963;
  return (
    <figure>
      <svg viewBox="0 0 530 376" role="img" aria-label={`Share of income in ${when}: ${NAMES.map((n, i) => `${n} ${Math.round(PIE[year][i]!)}%`).join(', ')}`}>
        {slices}
      </svg>
      <div className="hm-pick" role="group" aria-label="Year">
        <button type="button" aria-pressed={year === 'today'} onClick={() => setYear('today')}>Today</button>
        <button type="button" aria-pressed={year === 'y1963'} onClick={() => setYear('y1963')}>1963</button>
      </div>
      <figcaption>
        Who gets America's income, before taxes. Each group is one fifth of adults. "Today" is {PIE_YEAR}, the latest full
        data. Source: World Inequality Database.
      </figcaption>
    </figure>
  );
}
