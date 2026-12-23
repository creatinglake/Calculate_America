/** What published studies say Medicare for All would do to total spending. */
import { STUDIES } from '../data/healthcare';
import { Band } from './parts';

const pos = (v: number) => `${((v + 20) / 45) * 100}%`;
const sign = (v: number) => (v < 0 ? `${-v}% less` : `${v}% more`);

export function Studies() {
  return (
    <Band tone="pale" title="What do the studies say about Medicare for All?" lead="They don't agree. They make different guesses about how much doctors and hospitals would be paid, and how much more care people would use.">
      <div className="hb-studies">
        <p className="hb-ends" aria-hidden><span>We'd spend less</span><span>We'd spend more</span></p>
        {STUDIES.map((s) => (
          <div className="hb-study" key={s.name}>
            <p><a href={s.url}>{s.name}</a>, {s.year}<small>{s.by}</small></p>
            <div className="hb-track" aria-hidden><i className="hb-zero" />{s.high !== undefined && <i className="hb-span" style={{ left: pos(s.low), right: `calc(100% - ${pos(s.high)})` }} />}{[s.low, s.high].map((v) => v !== undefined && <i key={v} className={`hb-dot ${v < 0 ? 'hb-them' : 'hb-us'}`} style={{ left: pos(v) }} />)}</div>
            <b>{s.high === undefined ? sign(s.low) : `${s.low}% to ${s.high}% more`}</b>
          </div>
        ))}
      </div>
      <p className="hb-fine">Change in total US health spending in one year. Each study looked at a somewhat different plan.</p>
      <h3 className="hb-sub">What it would mean for families</h3>
      <div className="hb-sides">
        <article><p className="hb-label">From the left</p><h4>PERI, University of Massachusetts, 2018</h4><p>A family making $60,000 with job insurance would come out about <b>$1,600 a year ahead</b>. The richest 20% would pay more. Employers keep paying most of what they pay now, and new taxes fall on wealth, investments and nonessential shopping.</p><a href="https://peri.umass.edu/publication/economic-analysis-of-medicare-for-all/">Read the study</a></article>
        <article><p className="hb-label">From the right</p><h4>Heritage Foundation, 2019</h4><p>A couple with two children making $98,000 with job insurance would end up about <b>$9,200 a year behind</b>. About two thirds of households would lose money. It assumes a new 21.2% tax on all pay.</p><a href="https://www.heritage.org/sites/default/files/2019-11/SR219.pdf">Read the study</a></article>
        <article><p className="hb-label">Nonpartisan</p><h4>Congressional Budget Office, 2020</h4><p>Total spending in 2030 could be anywhere from <b>$700 billion lower to $300 billion higher</b>, depending on the design. Federal spending would rise by at least $1.5 trillion a year. More people would want care than the system could provide.</p><a href="https://www.cbo.gov/publication/56811">Read the study</a></article>
      </div>
      <p>Why does our example look better than Heritage's? Family insurance costs far more today than the roughly $13,500 in their example, and they also count the income tax you'd owe when employer insurance becomes ordinary pay. We don't count that.</p>
      <p>Mercatus, a free-market research center, found the federal government would need <a href="https://www.mercatus.org/economic-insights/expert-commentary/medicare-all-32-trillion-new-costs-or-2-trillion-savings">$32.6 trillion more over ten years</a>. Most of that would replace what families and employers already pay.</p>
    </Band>
  );
}
