/** / : the Calculate America home page. It has its own look (home.css), header and footer. */
import { Link } from '../app/router';
import { HomePie } from '../charts/HomePie';
import { EXAMPLE } from '../data/homeFigures';
import { TOOL_PATH } from '../site';
import '../home.css';

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export function Home() {
  return (
    <div className="home">
      <header>
        <div className="hm-in">
          <Link className="hm-logo" href="/"><img src="/calculate-america.svg" alt="" width="40" height="40" />Calculate America</Link>
          <nav aria-label="Main"><Link href={TOOL_PATH}>Your Share</Link><a href="#next">Healthcare</a><a href="#about">About</a></nav>
        </div>
      </header>
      <main>
        <section className="hm-band hm-hero">
          <div className="hm-in">
            <div className="hm-say">
              <h1>See for yourself how America adds up</h1>
              <p className="hm-lead">Calculate America makes simple tools for exploring the economy. Put in your own numbers, try a different idea, and see what would change.</p>
              <div className="hm-acts"><Link className="hm-btn" href={TOOL_PATH}>Try Your Share</Link><a className="hm-btn hm-alt" href="#how">How we do the math</a></div>
            </div>
            <img className="hm-scene" src="/home-table.svg" width="640" height="560" alt="A kitchen table in the morning: a cherry pie with a slice missing, a cup of coffee, a pencil and a calculator" />
          </div>
        </section>

        <section className="hm-band hm-pie">
          <div className="hm-in">
            <div className="hm-say">
              <h2>Start with one big pie</h2>
              <p className="hm-lead">All the income Americans make in a year is like one big pie. Here is how it gets sliced. Try 1963 to see how much that has changed.</p>
            </div>
            <HomePie />
          </div>
        </section>

        <section className="hm-band hm-tool">
          <div className="hm-in">
            <div className="hm-say">
              <h2>Your Share</h2>
              <p className="hm-lead">What would you make if America divided its income differently? Type in your income, then try America in 1963, Sweden today, or a split you make yourself.</p>
              <Link className="hm-btn" href={TOOL_PATH}>Try Your Share</Link>
            </div>
            <div className="hm-card">
              <dl><div><dt>Income today</dt><dd>{usd(EXAMPLE.income)}</dd></div><div><dt>Divided like</dt><dd>America in 1963</dd></div></dl>
              <div><p className="hm-big">+{usd(EXAMPLE.extra)}</p><p>extra income per year</p></div>
              <small>An example. It assumes the total size of the economy stays the same. Some people would make more and some would make less.</small>
            </div>
          </div>
        </section>

        <section className="hm-band hm-next" id="next">
          <div className="hm-in">
            <div className="hm-say">
              <span className="hm-tag">Coming next</span>
              <h2>The economics of healthcare</h2>
              <p className="hm-lead">Healthcare is one of the biggest costs most families have, and one of the hardest to see. Our next tool will help you follow the money.</p>
            </div>
            <ul>
              <li>Where does the money go?</li>
              <li>How much do you really pay, counting premiums, taxes and what your employer spends?</li>
              <li>What would change under another system, such as Medicare for All?</li>
            </ul>
          </div>
        </section>

        <section className="hm-band hm-how" id="how">
          <div className="hm-in">
            <h2>How we do the math</h2>
            <ul>
              <li><h3>Real data</h3><p>Every number comes from <Link href="/sources/">a source we name and link to</Link>, so you can check it.</p></li>
              <li><h3>Open methods</h3><p>We explain <Link href="/methods/">each calculation</Link> in plain words, and the code is public.</p></li>
              <li><h3>Honest about trade-offs</h3><p>Every choice has <Link href="/tradeoffs/">costs and benefits</Link>. We show both, and say when experts disagree or the data is thin.</p></li>
              <li><h3>Your numbers stay yours</h3><p>The tools run in your browser. What you type in is never sent to us or stored.</p></li>
            </ul>
          </div>
        </section>

        <section className="hm-band hm-why" id="about">
          <div className="hm-in">
            <h2>Hi, I'm Adam</h2>
            <p>I started Calculate America because I wanted to show people what different ways of dividing income and wealth might look like, using real numbers.</p>
            <p>Arguments about the economy are full of trillions. They're hard to picture, and it's hard to tell what they mean for your own life. I think most of us can work through these questions if the numbers are clear.</p>
            <p>So these are tools for exploring an idea, testing it, and imagining what a stronger, more functional system could look like. I won't tell you which answer to choose.</p>
            <p className="hm-sign">Adam Lake</p>
            <p><small>Methods advisor: James Green-Armytage.</small></p>
          </div>
        </section>
      </main>
      <footer>
        <div className="hm-in">
          <span>Calculate America</span>
          <span><Link href={TOOL_PATH}>Your Share</Link><Link href="/sources/">Sources</Link><a href="https://github.com/creatinglake/Calculate_America">Code</a></span>
        </div>
      </footer>
    </div>
  );
}
