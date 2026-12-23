/**
 * / : the calculator. Your income, your years of work, and a way of dividing
 * the country's income; the result is what that would have meant for you.
 */
import { useEffect, useId, useMemo, useState } from 'react';
import { SP500_REAL_RETURN, fifthShares, fromDataFile, mean, type FifthShares } from '../engine';
import { useFile } from '../app/useFile';
import { Link } from '../app/router';
import { FifthColumns } from '../charts/FifthColumns';
import { TopTable } from '../charts/TopTable';
import { WorkingLife } from '../charts/WorkingLife';
import { Summary } from '../components/Summary';
import { FifthSliders } from '../components/FifthSliders';
import { parseAmount } from '../components/IncomeForm';
import { distributionFor, prepare, simpleResult, wealthFor, whoGains, type Choice } from '../model/simple';
import { INCOME_STOPS, stopFor } from '../ui/incomeSlider';
import { useTween } from '../ui/useTween';
import { money, moneyDiff, percentAbove } from '../ui/format';

const CHOICES: { key: Choice; title: string; note: string }[] = [
  { key: '1963', title: 'America in 1963', note: 'When the middle got a bigger share' },
  { key: '1980', title: 'America in 1980', note: 'Before the top pulled away' },
  { key: 'SE', title: 'Sweden today', note: 'One of the more equal rich countries' },
  { key: 'equal', title: 'Everyone equal', note: 'Every adult gets the same amount' },
  { key: 'custom', title: 'Make your own', note: 'Set what each group gets' },
];
/** Each choice, to follow "If America divided its income". */
const PHRASE: Record<Choice, string> = {
  '1963': 'the way it did in 1963', '1980': 'the way it did in 1980', SE: 'the way Sweden does today',
  equal: 'equally', custom: 'the way I would',
};
/** A shared link can open on a division, like ?split=1980. */
const fromLink = (): Choice => {
  const s = new URLSearchParams(window.location.search).get('split');
  return CHOICES.some((c) => c.key === s && c.key !== 'custom') ? (s as Choice) : '1963';
};
const MAX_YEARS = 50;
/** Share of the extra income invested, until the person moves the slider. */
const DEFAULT_INVESTED = 0.5;

export function Calculator() {
  const id = useId();
  const ptinc = useFile('us-ptinc'), comparisons = useFile('comparisons'), macro = useFile('us-macro'), hweal = useFile('us-hweal');
  const [income, setIncome] = useState('50,000');
  const [edited, setEdited] = useState(false);
  const [couple, setCouple] = useState(false);
  const [years, setYears] = useState(20);
  const [choice, setChoice] = useState<Choice>(fromLink);
  const [custom, setCustom] = useState<FifthShares | null>(null);
  const [save, setSave] = useState(DEFAULT_INVESTED);

  const data = useMemo(
    () => (ptinc.data && comparisons.data && macro.data ? prepare(ptinc.data, comparisons.data, macro.data) : null),
    [ptinc.data, comparisons.data, macro.data],
  );
  const scenario = useMemo(() => (data ? distributionFor(data, choice, custom) : null), [data, choice, custom]);
  const amount = parseAmount(income);
  const valid = Number.isFinite(amount) && amount > 0;
  const result = useMemo(
    () => {
      if (!data || !scenario || !valid) return null;
      const run = (saveRate: number) => simpleResult(data, scenario, { income: amount, couple, years, saveRate, realReturn: SP500_REAL_RETURN });
      const r = run(save);
      // A loss has no savings choice to make, so it always counts in full.
      return r.wealthIfAll < 0 ? run(1) : r;
    },
    [data, scenario, valid, amount, couple, years, save],
  );

  const [yearly, total, wealth] = useTween(result ? [result.yearly, result.total, result.wealth] : [0, 0, 0]) as [number, number, number];

  const wealthNow = useMemo(() => (hweal.data && data ? fromDataFile(hweal.data, data.year) : null), [hweal.data, data]);
  // The bar with the headline numbers steps aside while the result or the summary is on screen.
  const [barHidden, setBarHidden] = useState(true);
  const ready = result !== null;
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const res = document.querySelector('.result')?.getBoundingClientRect(), end = document.getElementById('summary')?.getBoundingClientRect();
      const bottom = window.innerHeight - 90;
      setBarHidden(!!res && !!end && ((res.top < bottom && res.bottom > 120) || end.top < bottom));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [ready, choice, wealthNow]);

  const intro = (
    <div className="intro">
      <h1>What would you make if America divided its income differently?</h1>
      <p className="dek">Same country, same total income. Only the way it's shared changes.</p>
    </div>
  );
  const wealthThen = useMemo(() => (hweal.data && data ? wealthFor(hweal.data, data.comparisons, data.year, choice) : null), [hweal.data, data, choice]);
  const error = ptinc.error ?? comparisons.error ?? macro.error ?? hweal.error;
  if (error) return <>{intro}<p role="alert" className="alert">Couldn't load the data: {error}</p></>;
  if (!data || !scenario || !wealthNow) return <>{intro}<p className="sub">Loading the data…</p></>;

  const label = choice === 'custom' ? 'Your division' : CHOICES.find((c) => c.key === choice)!.title;
  const todayShares = fifthShares(data.today);
  const adults = data.file.adults![String(data.year)]!;
  const wid = 'Source: World Inequality Database, income before taxes, adults 20 and over.';
  const about: Record<Choice, string> = {
    '1963': `${wid} Both years are measured the same way.`,
    '1980': `${wid} Both years are measured the same way.`,
    SE: `${wid} Sweden's figures (${data.comparisons.areas.SE!.ptinc!.year}) are built from surveys and tax records with somewhat different rules, so compare them loosely.`,
    equal: `${wid} "Everyone equal" is worked out, not observed.`,
    custom: `${wid} "Your division" is worked out from your sliders, not observed.`,
  };
  const wealthNote = `Source: World Inequality Database, wealth of adults 20 and over. ${
    choice === 'SE' ? `Sweden's figures (${data.comparisons.areas.SE!.hweal!.year}) are estimated with different rules, so compare them loosely.`
      : choice === 'equal' ? '"Everyone equal" is worked out, not observed.'
        : choice === 'custom' ? '' : 'Both years are measured the same way.'}`;
  const pick = (c: Choice) => {
    if (c === 'custom' && choice !== 'custom') {
      // Start from what's on screen, so it can be adjusted from there.
      setCustom(fifthShares(scenario));
    }
    setChoice(c);
  };
  const tone = (n: number) => n < 0;
  // "Extra", "Lost" or "Change in", so the short titles always match the number's sign.
  const word = (n: number) => { const s = Math.sign(Math.round(n / 100)); return s > 0 ? 'Extra' : s < 0 ? 'Lost' : 'Change in'; };
  const losing = !!result && result.wealthIfAll < 0;
  const percent = `${Math.round(save * 100)}%`;
  const mixed = result && Math.sign(Math.round(result.yearly / 100)) !== Math.sign(Math.round(result.total / 100));

  return (
    <>
      {intro}
      <div className="layout">
        <div className="inputs panel">
          <section className="in-group" aria-labelledby={`${id}-you`}>
            <h2 id={`${id}-you`} className="panel-h">1. About you</h2>
            <div className="field">
              <label htmlFor={`${id}-inc`}>Income per year, before taxes</label>
              <div className="money-in" data-invalid={!Number.isFinite(amount)}>
                <span aria-hidden>$</span>
                <input id={`${id}-inc`} inputMode="decimal" autoComplete="off" value={income}
                  aria-invalid={!Number.isFinite(amount)}
                  onChange={(e) => { setIncome(e.target.value); setEdited(true); }} />
              </div>
              {!Number.isFinite(amount) ? <p className="hint">Enter a number, like 50,000.</p>
                : !edited && <p className="hint">This is an example. Slide it or type your own.</p>}
              <input type="range" className="income-slide" min={0} max={INCOME_STOPS.length - 1} aria-label="Income slider"
                value={valid ? stopFor(amount) : 0} aria-valuetext={money(INCOME_STOPS[valid ? stopFor(amount) : 0]!)}
                onChange={(e) => { setIncome(INCOME_STOPS[Number(e.target.value)]!.toLocaleString('en-US')); setEdited(true); }} />
              <p className="slide-ends" aria-hidden><span>$1,000</span><span>$1 million</span></p>
            </div>
            <label className="switch field">
              <input type="checkbox" checked={couple} onChange={(e) => setCouple(e.target.checked)} />
              <span className="track" aria-hidden />
              This is a couple's income
            </label>
            <p className="hint couple-note">Counts as two people making half each. Each one starts lower in line, and the result adds up both.</p>
            <div className="field">
              <div className="slider-row">
                <label htmlFor={`${id}-yrs`}>Years worked</label>
                <output htmlFor={`${id}-yrs`} className="tabular">{years}</output>
              </div>
              <input id={`${id}-yrs`} type="range" min={1} max={MAX_YEARS} value={years} onChange={(e) => setYears(Number(e.target.value))} />
              <p className="hint">Based on a typical 1% raise each year over a working life, on top of inflation and general wage growth.</p>
            </div>
          </section>
          <section className="in-group" aria-labelledby={`${id}-div`}>
            <h2 id={`${id}-div`} className="panel-h">2. Divide income like</h2>
            <div className="picks" role="radiogroup" aria-labelledby={`${id}-div`}>
              {CHOICES.map((c) => (
                <label key={c.key} className="pick">
                  <input type="radio" name={`${id}-choice`} checked={choice === c.key} onChange={() => pick(c.key)} />
                  <span><strong>{c.title}</strong><small>{c.note}</small></span>
                </label>
              ))}
            </div>
            {choice === 'custom' && custom && (
              <FifthSliders shares={custom} today={todayShares} onChange={setCustom} />
            )}
          </section>
        </div>

        {result && (
          <a className="peek" data-hidden={barHidden} tabIndex={barHidden ? -1 : undefined} aria-hidden={barHidden} href={`#${id}-res`} onClick={(e) => { e.preventDefault(); document.getElementById(`${id}-res`)?.scrollIntoView({ block: 'center' }); }}>
            <span><strong data-negative={tone(result.yearly)}>{moneyDiff(yearly)}</strong> {word(result.yearly).toLowerCase()} income per year</span>
            <span><strong data-negative={tone(result.wealth)}>{moneyDiff(wealth)}</strong> {word(result.wealth).toLowerCase()} wealth over {years} {years === 1 ? 'year' : 'years'}</span>
          </a>
        )}

        <div className="stack">
          {!result ? <p className="card">Enter your income to see your result.</p> : (
            <section className="card result" aria-labelledby={`${id}-res`}>
              <h2 id={`${id}-res`} className="kpi-label">Your result: {label}</h2>
              <h3 className="glance" data-negative={tone(result.yearly)}>{word(result.yearly)} income per year</h3>
              <p className="kpi">
                <span className="kpi-num" data-negative={tone(result.yearly)}>{moneyDiff(yearly)}</span>
              </p>
              <p className="result-text">
                {couple ? 'You two' : 'You'} would make <strong>{money(result.newIncome)}</strong> a year instead of{' '}
                <strong>{money(amount)}</strong>. Right now {couple ? 'you each' : 'you'} make more than about{' '}
                {percentAbove(result.percentile * 100)}% of adults.
              </p>
              <div className="tiles">
                <div className="tile">
                  <h3 className="glance" data-negative={tone(result.total)}>Total {word(result.total).toLowerCase()} income</h3>
                  <p className="tile-num" data-negative={tone(result.total)}>{moneyDiff(total)}</p>
                  <p className="tile-line">Change in income over {years} {years === 1 ? 'year' : 'years'} (before taxes)</p>
                  <p className="fine">Each year's change, added up.</p>
                </div>
                <div className="tile">
                  <h3 className="glance" data-negative={tone(result.wealth)}>{losing ? 'Lost wealth' : 'Extra wealth built up'}</h3>
                  <p className="tile-num" data-negative={tone(result.wealth)}>{moneyDiff(wealth)}</p>
                  <p className="tile-line">{losing
                    ? <>What the lost income could have grown to in the S&amp;P 500</>
                    : <>Change in wealth today if you'd saved {percent} of it in the S&amp;P 500</>}</p>
                  {!losing && (
                    <>
                      <div className="slider-row save-row">
                        <label htmlFor={`${id}-save`}>Amount saved</label>
                        <output htmlFor={`${id}-save`} className="tabular">{percent}</output>
                      </div>
                      <input id={`${id}-save`} type="range" min={0} max={100} step={5} value={Math.round(save * 100)}
                        aria-valuetext={percent} onChange={(e) => setSave(Number(e.target.value) / 100)} />
                      <p className="slide-ends" aria-hidden><span>0%</span><span>100%</span></p>
                    </>
                  )}
                  <p className="fine">{losing ? 'This counts all of it as invested. ' : "How much of the extra income you'd have put away. "}Assumes it grew {Math.round(SP500_REAL_RETURN * 100)}% a year, a rough average and not a promise.</p>
                </div>
              </div>
              {mixed && (
                <p className="assumption">
                  Why these can differ: the total compares this division with how income was really divided in each past
                  year, and that has changed over time.
                </p>
              )}
            </section>
          )}
          <FifthColumns today={todayShares} scenario={fifthShares(scenario)} year={data.year} label={label} percentile={result?.percentile ?? null} source={about[choice]} average={mean(data.today)} adults={adults} />
          <TopTable income={data.today} scenario={scenario} wealth={wealthNow} wealthScenario={wealthThen} equal={choice === 'equal'} wealthNote={wealthNote} adults={adults} year={data.year} label={label} custom={choice === 'custom'} source={about[choice]} />
          {result && result.byYear.length > 1 && <WorkingLife rows={result.byYear} source={`Worked out from World Inequality Database income data for ${result.firstYear} to ${data.year}. The wealth line assumes a steady 7% a year, not actual S&P 500 history.`} />}
          <details className="card how">
            <summary>How this is worked out</summary>
            <ul className="sub">
              <li>We find your place among American adults in {data.year}, the latest year with full data, and look up what someone in that place would get if the same total income were divided the other way.</li>
              <li>We don't assume you always made what you make now. Going back in time, we move you down the line by about 1% a year. That fits US pay by age: full-time workers aged 45 to 54 typically make about 20% more than those aged 25 to 34 (Bureau of Labor Statistics, 2026). Your own path could be steeper or flatter.</li>
              <li>The total repeats that for each of the {years} years from {data.year - years + 1} to {data.year}, using what the economy and the real division were in each year. That is why it isn't simply this year's difference times {years}.</li>
              <li>The wealth figure invests part of each year's change (all of it, if you'd make less) and grows it {Math.round(SP500_REAL_RETURN * 100)}% a year, roughly what the S&amp;P 500 has returned since 1928 after inflation with dividends reinvested (NYU Stern, Damodaran). The change is before taxes, so what you could really invest would be smaller.</li>
              <li>It assumes the economy would have been the same size. In real life that depends on the policies used. <Link href="/tradeoffs/">Would it be?</Link></li>
              <li>Incomes at the very top are estimated from tax records and national accounts (World Inequality Database). Another research team finds a smaller top 1% share; Methods compares the two.</li>
              <li>Everything is before taxes and in today's dollars. Your place is approximate, and works best for income from a job.</li>
            </ul>
            <p className="sub"><Link href="/methods/">Full methods</Link> and <Link href="/sources/">data sources</Link>.</p>
          </details>
          {result && <Summary result={result} phrase={PHRASE[choice]} split={choice === 'custom' ? '' : choice} years={years} save={save} couple={couple} gains={whoGains(data.today, scenario)} />}
        </div>
      </div>
    </>
  );
}
