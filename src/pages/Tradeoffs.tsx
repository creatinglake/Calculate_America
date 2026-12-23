/** /tradeoffs: would sharing income more equally shrink the economy? */
import { useMemo, type ReactNode } from 'react';
import { buildQuantile, fromDataFile, revenueMaximizingTopRate, type Distribution } from '../engine';
import { useFile } from '../app/useFile';
import { Link } from '../app/router';
import { CountryGrowth } from '../charts/CountryGrowth';
import { TopRates } from '../charts/TopRates';
import { breakEven, leak } from '../model/tradeoffs';
import { money, pct } from '../ui/format';

const PLACES = [0.25, 0.5, 0.75, 0.9, 0.99];
const RATE = 0.37;

function Part({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card essay"><h2 className="card-title">{title}</h2>{children}</section>;
}
const A = ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>;

export function Tradeoffs() {
  const ptinc = useFile('us-ptinc'), comps = useFile('comparisons'), macro = useFile('us-macro'), extra = useFile('tradeoffs');
  const v = useMemo(() => {
    if (!ptinc.data || !comps.data || !macro.data || !extra.data) return null;
    const year = Math.max(...ptinc.data.years);
    const today = fromDataFile(ptinc.data, year);
    const se = comps.data.areas.SE!.ptinc!, bins = comps.data.bins;
    const sweden: Distribution = { p0: bins.map((b) => b.p0), p1: bins.map((b) => b.p1), avg: se.avg, thr: se.thr };
    const top = (e: number) => revenueMaximizingTopRate(buildQuantile(today), e)!;
    const old = breakEven(today, fromDataFile(ptinc.data, 1963), PLACES), swe = breakEven(today, sweden, PLACES);
    const total = (g: number) => (1 + g) ** (extra.data!.meta.last - extra.data!.meta.first) - 1;
    const start = (y: number, amount: number) => (amount / macro.data!.priceIndex[String(y)]!) * macro.data!.cpi.ratio;
    return { year, top, old, swe, total, start, a: top(0.25).pareto, d: extra.data };
  }, [ptinc.data, comps.data, macro.data, extra.data]);

  const intro = (
    <div className="intro">
      <p className="eyebrow">The trade-offs</p>
      <h1>Would sharing more shrink the pie?</h1>
      <p className="dek">
        The calculator divides the same total income in different ways. In real life, changing how income is divided can
        change the total. Here is what the evidence says, on both sides.
      </p>
    </div>
  );
  const error = ptinc.error ?? comps.error ?? macro.error ?? extra.error;
  if (error) return <>{intro}<p role="alert" className="alert">Couldn't load the data: {error}</p></>;
  if (!v) return <>{intro}<p className="sub">Loading the data…</p></>;

  const { US, SE } = v.d.areas as Record<string, (typeof v.d.areas)[string]>;
  const cents = (e: number) => Math.round(leak(RATE, v.a, e) * 100);
  const mid = v.old.find((r) => r.p === 0.5)!;

  return (
    <>
      {intro}
      <div className="stack essay-stack">
        <p className="note" role="note"><strong>Draft.</strong> Not yet reviewed by Adam Lake or James Green-Armytage.</p>

        <Part title="The short answer">
          <ul>
            <li>There is a real cost. Taxing income and moving it around changes what people do, and some income is lost along the way.</li>
            <li>For moderate changes, most evidence finds the cost is much smaller than the amount moved. For extreme changes, such as making everyone equal, it could be very large.</li>
            <li>Several rich countries divide income much more equally than the US and have still grown. The US is richer than most of them, though, and its economy grew a little faster.</li>
            <li>How it's done matters as much as how much. Some policies cost far more than others, and a few appear to pay for themselves.</li>
          </ul>
        </Part>

        <Part title="It depends on the policies">
          <p>
            More equality can come at a cost to total GDP, and people can reasonably disagree about whether that's a good
            trade. But it doesn't have to cost the same amount every time, and it may not always cost anything. It depends on
            how a country gets there. Taxing the rich is only one way:
          </p>
          <ul>
            <li><strong>More equal paychecks.</strong> Pay can be closer together before any taxes, for example through bargaining between workers and employers or higher minimum pay. Bargaining is most of how the Nordic countries do it. If pay is pushed too far from what the work brings in, it can cost jobs.</li>
            <li><strong>Investing in people.</strong> Better health and schooling for poorer children can raise what they earn as adults. This costs money first and pays back slowly.</li>
            <li><strong>Taxes and benefits.</strong> This moves money directly. It's also where the "leaky bucket" below applies most clearly.</li>
          </ul>
          <p>
            That's why the calculator keeps the total the same. There is no single number for how much the economy would
            shrink or grow under a given division, because the division alone doesn't say which policies were used.
          </p>
        </Part>

        <Part title="The case against: the leaky bucket">
          <p>
            In 1975 the economist Arthur Okun compared redistribution to{' '}
            <A to="https://www.brookings.edu/book/equality-and-efficiency-the-big-tradeoff">carrying water in a leaky bucket</A>. You can move
            money from rich to poor, but some leaks out on the way. If a tax takes more of each extra dollar, some people
            work less, invest less, move, or spend effort avoiding the tax. If help shrinks as someone earns more, they
            have less reason to earn. Economists call the value lost this way the <strong>deadweight loss</strong>.
          </p>
          <p>The strongest evidence on this side:</p>
          <ul>
            <li><A to="https://eml.berkeley.edu/~dromer/papers/RomerandRomerAERJune2010.pdf">Romer and Romer</A> studied US tax changes since World War II and found that a tax increase of 1% of GDP lowered output by nearly 3% over three years.</li>
            <li><A to="https://www.nber.org/papers/w24982">Akcigit and coauthors</A> found that higher income taxes in the 20th century reduced the number of inventions and moved inventors to other states. That kind of loss can build up over time.</li>
            <li>The US has higher GDP per person than most of the more equal countries. Economists disagree about how much of that is because of its lower taxes. Americans also work more hours a year than people in most of Western Europe.</li>
          </ul>
        </Part>

        <Part title="How big is the leak?">
          <p>
            It depends on how strongly people react to taxes. A{' '}
            <A to="https://eml.berkeley.edu/~saez/saez-slemrod-giertzJEL09elasticity.pdf">major review of the research</A> put the most
            reliable US estimates between 0.12 and 0.40: when people keep 10% more of each extra dollar, the income they
            report rises by about 1.2% to 4%.
          </p>
          <p>
            Using that range, raise today's top federal rate of {pct(RATE, 0)} a little. Of every $1 it would bring in if nobody
            changed, about <strong>{cents(0.12)} to {cents(0.4)} cents</strong> never arrives. The rest does.
          </p>
          <p>
            The leak grows as rates rise. At some point a higher rate brings in nothing more: about {pct(v.top(0.4).rate, 0)} at
            the high end of that range, and {pct(v.top(0.25).rate, 0)} in the middle. Those are rates for all taxes on
            income combined, not only the federal one, so there is less room than it looks. Estimates like these also mostly capture
            the first few years, and could miss slower effects such as fewer new companies or inventions.
          </p>
        </Part>

        <Part title="How much would the economy have to shrink to cancel the gain?">
          <p>
            Here is another way to weigh it. Suppose income were divided as it was in 1963, but doing that made the whole
            economy smaller. Someone in the middle would still come out ahead unless the economy shrank by more
            than <strong>{pct(mid.shrink, 0)}</strong>.
          </p>
          <div className="table-scroll">
            <table className="data-table wrap">
              <thead><tr><th scope="col">People who earn more than</th><th scope="col">Divided like 1963</th><th scope="col">Gain is gone if the economy shrinks</th><th scope="col">Divided like Sweden</th><th scope="col">Gain is gone if the economy shrinks</th></tr></thead>
              <tbody>
                {PLACES.map((p, i) => (
                  <tr key={p}>
                    <th scope="row">{pct(p, 0)} of adults</th>
                    {[v.old[i]!, v.swe[i]!].flatMap((r, j) => [
                      <td key={`${j}c`}>{r.change > 0 ? '+' : '−'}{pct(Math.abs(r.change), 0)}</td>,
                      <td key={`${j}s`}>{r.shrink > 0 ? pct(r.shrink, 0) : 'No gain'}</td>,
                    ])}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            For comparison, US GDP per person fell by about 4% from 2007 to 2009, in the Great Recession. This doesn't show that the change would be good or easy.
            People near the top lose even if the economy doesn't shrink at all, and slower growth adds up year after year
            in a way that a one-time drop doesn't.
          </p>
        </Part>

        <CountryGrowth data={v.d} />
        <Part title="What other countries show">
          <p>
            From {v.d.meta.first} to {v.d.meta.last}, average income grew at almost the same pace in the US and Sweden,
            about {pct(US!.growth.all)} a year. But the bottom half's income before taxes grew by {pct(v.total(US!.growth.b50), 0)} in
            total in the US and {pct(v.total(SE!.growth.b50), 0)} in Sweden. Counting taxes and benefits, the gap is
            smaller: {pct(US!.afterTaxB50Growth)} a year in the US and {pct(SE!.afterTaxB50Growth)} in Sweden.
          </p>
          <p>
            On total output the US did better. GDP per person grew {pct(US!.gdpGrowth, 2)} a year, ahead of every other country in the chart,
            and reached about {money(US!.gdpPerPerson)} in {v.d.meta.last} against {money(SE!.gdpPerPerson)} in Sweden, after adjusting for
            prices. Norway is richer still, but it has a great deal of oil.
          </p>
          <p>
            So a more equal country can grow. That doesn't prove the US would keep its growth if it copied one, because
            countries differ in many ways. It's also worth knowing how they do it:
          </p>
          <ul>
            <li>It's mostly paychecks, not taxes. A <A to="https://www.nber.org/digest/202505/wage-compression-drives-nordic-income-equality">2025 study of the Nordic countries</A> found that more equal hourly wages, set by coordinated bargaining, explain most of the difference from the US. Taxes and benefits explain about a third.</li>
            <li><A to="https://www.aeaweb.org/doi/10.1257/app.20200703">A study of 26 European countries</A> found that the US actually redistributes a larger share of its income to low earners than any of them. Europe is more equal because pay is more equal to begin with.</li>
            <li>Their taxes are high for nearly everyone, not only the rich. Denmark collected <A to="https://www.oecd.org/en/publications/revenue-statistics-2025_3a264267-en/full-report/tax-revenue-trends-1965-2024_98c75833.html">about 45% of GDP in taxes in 2024</A>, against 25.5% in the US.</li>
          </ul>
        </Part>

        <Part title="Could more equality help growth?">
          <p>Possibly, up to a point. This is the most disputed part.</p>
          <ul>
            <li><A to="https://www.imf.org/external/pubs/ft/sdn/2014/sdn1402.pdf">IMF economists</A> compared many countries and found that lower inequality went with faster, longer-lasting growth, and that redistribution didn't seem to hurt growth except in extreme cases.</li>
            <li>An <A to="https://www.oecd.org/social-issues-migration-health/trends-in-income-inequality-and-its-impact-on-economic-growth_5jxrjncwxv6j-en">OECD study</A> found that inequality slowed growth, mainly because poorer families could invest less in their children's education.</li>
            <li><A to="https://www.nber.org/papers/w26144">Hendren and Sprung-Keyser</A> reviewed 133 US policies. Many that invested in low-income children's health and education paid for themselves through higher taxes later. Most programs for adults did not.</li>
            <li><A to="https://researchonline.lse.ac.uk/id/eprint/107919">Hope and Limberg</A> looked at major tax cuts for the rich in 18 countries over 50 years. The top 1%'s share rose, with no clear effect on growth or unemployment.</li>
          </ul>
          <p>
            Comparing countries can't settle this. Growth has many causes, results change with the method, and
            fast-growing countries may simply find it easier to share.
          </p>
        </Part>

        <TopRates data={v.d} />
        <Part title="What about the 91% tax rate?">
          <p>
            From 1951 to 1963 the top federal rate was 91% or 92%, and the economy grew quickly. That shows very high top rates
            and strong growth can happen together. It doesn't show that one caused the other: more Americans
            were finishing school, and many competing countries were still rebuilding after the war.
          </p>
          <p>
            Very few people paid 91%, and only on part of their income. In 1963 it applied to a single person's taxable income
            above $200,000, about {money(v.start(1963, 200_000))} in today's prices. Deductions and lower rates on investment gains
            cut the bill further. Counting every tax, the top 1% paid about {pct(v.d.topAverageRate['1963']!, 0)} of their income
            in 1963 and {pct(v.d.topAverageRate['2019']!, 0)} in 2019. That is a real drop, but much smaller than the drop from 91% to 37%.
          </p>
          <p>You can try old tax rates on today's incomes in the <Link href="/taxes/">tax calculator</Link>.</p>
        </Part>

        <Part title="What this means for the calculator">
          <ul>
            <li><strong>Treat results as "if the total stayed the same."</strong> For moderate changes that is a fair starting point. The real total could be somewhat lower, or possibly higher.</li>
            <li><strong>"Everyone equal" is arithmetic, not a plan.</strong> If everyone got the same whatever they did, there would be far less reason to work, train or take risks, and the total would probably shrink a lot.</li>
            <li><strong>The method matters.</strong> The calculator shows a different division, not how to get there. Raising pay, investing in children, taxing and sending checks would each have different costs.</li>
          </ul>
          <p>
            Income data is also debated. This page uses the World Inequality Database. Auten and Splinter's estimates show
            much less growth in US inequality; <Link href="/methods/">Methods</Link> compares the two.
          </p>
        </Part>
      </div>
    </>
  );
}
