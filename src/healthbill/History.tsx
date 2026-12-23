/** Health spending as a share of the economy since 1970, drawn year by year. */
import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { HISTORY_START, PEER_SHARE, US_SHARE } from '../data/healthcare';
import { Band } from './parts';

const END = HISTORY_START + US_SHARE.length - 1, H = 340, M = { top: 18, right: 20, bottom: 32, left: 44 };
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function History() {
  const W = window.matchMedia('(max-width: 40rem)').matches ? 380 : 760;
  const [year, setYear] = useState(END);
  const [run, setRun] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // Play once, the first time the chart comes into view.
  useEffect(() => {
    if (still() || !box.current) return;
    const seen = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { seen.disconnect(); setRun(1); } }, { threshold: 0.6 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (!run) return;
    let frame = 0, start: number | null = null;
    const step = (t: number) => {
      start ??= t;
      const k = Math.min(1, (t - start) / 5000);
      setYear(Math.round(HISTORY_START + k * (END - HISTORY_START)));
      if (k < 1) frame = requestAnimationFrame(step); else setRun(0);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  const x = scaleLinear().domain([HISTORY_START, END]).range([M.left, W - M.right]);
  const y = scaleLinear().domain([0, 20]).range([H - M.bottom, M.top]);
  const path = line<number>().x((_, i) => x(HISTORY_START + i)).y((d) => y(d));
  const at = year - HISTORY_START, us = US_SHARE[at]!, peer = PEER_SHARE[at]!;
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRun(0);
    setYear(Math.min(END, Math.max(HISTORY_START, Math.round(x.invert(((e.clientX - r.left) / r.width) * W)))));
  };
  return (
    <Band tone="pale" title="How we pulled away from other countries" lead="In 1970, we spent only a little more of our economy on healthcare than other wealthy countries did. Then the gap kept growing.">
      <div className="hb-chart" ref={box}>
        <div className="hb-read">
          <p className="hb-year" data-testid="year">{year}</p>
          <p><i className="hb-us" />United States <b>{us.toFixed(1)}%</b></p>
          <p><i className="hb-them" />Other wealthy countries <b>{peer.toFixed(1)}%</b></p>
          <button type="button" onClick={() => setRun((n) => n + 1)}>Play it again</button>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" onPointerMove={move} onPointerDown={move} aria-label="Health spending as a share of the economy. The US rose from 6 percent in 1970 to 17.2 percent in 2024. Other wealthy countries rose from 4.9 to 11.2 percent.">
          {[0, 5, 10, 15, 20].map((t) => (
            <g key={t}><line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke="#cfe0da" /><text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end">{t}%</text></g>
          ))}
          {[1970, 1980, 1990, 2000, 2010, 2020].map((t) => <text key={t} x={x(t)} y={H - 8} textAnchor="middle">{t}</text>)}
          <line x1={x(year)} x2={x(year)} y1={M.top} y2={H - M.bottom} stroke="#8aa39c" strokeDasharray="3 4" />
          {([[PEER_SHARE, '#00806a'], [US_SHARE, '#c2452f']] as const).map(([s, color]) => (
            <g key={color}>
              <path d={path(s) ?? ''} fill="none" stroke={color} strokeWidth="2" opacity=".18" />
              <path d={path(s.slice(0, at + 1)) ?? ''} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
              <circle cx={x(year)} cy={y(s[at]!)} r="6" fill={color} stroke="#fff" strokeWidth="2" />
            </g>
          ))}
        </svg>
      </div>
      <ul className="hb-facts hb-three">
        <li><b>$2,265</b>US spending per person in 1970, in today's money. That was about 7% of the economy.</li>
        <li><b>$16,667</b>US spending per person in 2025. The economy grew to about 2.7 times its 1970 size per person, and healthcare went from about 7% of it to 18.5%.</li>
        <li><b>About 80%</b>of the gap with other countries is hospital and doctor care. Americans see doctors less often and have shorter hospital stays, so the gap is mainly higher prices.</li>
      </ul>
      <details><summary>See the numbers as a table</summary>
        <table><thead><tr><th>Year</th><th>United States</th><th>Other wealthy countries</th></tr></thead>
          <tbody>{US_SHARE.map((v, i) => <tr key={i}><th>{HISTORY_START + i}</th><td>{v}%</td><td>{PEER_SHARE[i]}%</td></tr>)}</tbody></table>
      </details>
      <p className="hb-fine">Other wealthy countries: the average of Australia, Austria, Belgium, Canada, France, Germany, Japan, the Netherlands, Sweden, Switzerland and the UK, for those with data each year. The per-person figures, the 7% and the 18.5% come from a wider US measure than the chart and the comparison above. The 80% is for 2021 and includes medicine given in hospitals and clinics, from the <a href="https://www.healthsystemtracker.org/spending/what-drives-health-spending-in-the-u-s-compared-to-other-countries/">Peterson-KFF Health System Tracker</a>.</p>
    </Band>
  );
}
