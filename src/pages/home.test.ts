import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { EXAMPLE, PIE, PIE_YEAR } from '../data/homeFigures';
import type { Comparisons, Macro } from '../data/load';
import { fifthShares, type Distribution } from '../engine';
import { loadData } from '../engine/test/data';
import { distributionFor, prepare, simpleResult } from '../model/simple';
import { movedTo } from '../site';

const json = <T,>(name: string) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8')) as T;
const data = prepare(loadData('us-ptinc'), json<Comparisons>('comparisons'), json<Macro>('us-macro'));
const list = (d: Distribution) => { const s = fifthShares(d); return [s.q1, s.q2, s.q3, s.q4, s.q5 + s.top1]; };
const then = distributionFor(data, '1963', null)!;

it('the home page pie matches the data', () => {
  expect(data.year).toBe(PIE_YEAR);
  list(data.today).forEach((s, i) => expect(s * 100).toBeCloseTo(PIE.today[i]!, 1));
  list(then).forEach((s, i) => expect(s * 100).toBeCloseTo(PIE.y1963[i]!, 1));
});
it('the home page example matches the calculator', () => {
  const r = simpleResult(data, then, { income: EXAMPLE.income, couple: false, years: 20, saveRate: 0.5, realReturn: 0.07 });
  expect(Math.round(r.yearly / 100) * 100).toBe(EXAMPLE.extra);
});
it('sends old Your Share links to its new page', () => {
  expect(movedTo('/', '?split=1980')).toBe('/your-share/?split=1980');
  expect(movedTo('/', '')).toBeNull();
  expect(movedTo('/your-share/', '?split=1980')).toBeNull();
});
