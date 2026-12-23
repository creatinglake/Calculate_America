/** /your-health-bill/ : the healthcare tool. It has its own look (health-bill.css), header and footer. */
import { useState } from 'react';
import { Link } from '../app/router';
import { ShareButtons } from '../components/ShareBox';
import { HEALTH_SOURCES } from '../data/healthcare';
import { Compare } from '../healthbill/Compare';
import { GettingSick } from '../healthbill/GettingSick';
import { History } from '../healthbill/History';
import { Band } from '../healthbill/parts';
import { Rebuild } from '../healthbill/Rebuild';
import { YourBill } from '../healthbill/YourBill';
import { HEALTH_PATH, ORIGIN, TOOL_PATH } from '../site';
import type { Size } from '../model/healthBill';
import '../health-bill.css';

const SHARE = 'The US spends about $16,700 per person on healthcare, far more than countries that cover everyone. What would you pay under a different system?';

export function HealthBill() {
  const [size, setSize] = useState<Size>('one');
  return (
    <div className="hb">
      <header><div className="hb-in">
        <Link className="hb-logo" href={HEALTH_PATH}><img src="/health-bill.svg" alt="" width="36" height="36" />Your Health Bill</Link>
        <nav aria-label="Main"><Link href={TOOL_PATH}>Your Share</Link><Link href="/">Calculate America</Link></nav>
      </div></header>
      <main>
        <YourBill size={size} setSize={setSize} />
        <Compare size={size} setSize={setSize} />
        <History />
        <Rebuild size={size} setSize={setSize} />
        <GettingSick />
        <Band id="share" tone="pale" title="Share this">
          <p className="hb-share">{SHARE}</p>
          <ShareButtons text={SHARE} url={`${ORIGIN}${HEALTH_PATH}`} />
        </Band>
        <Band title="Where the numbers come from">
          <p>Our halfway goal is close to the 2026 Yale study. Other studies of Medicare for All in the US range from <a href="https://doi.org/10.1016/S0140-6736(19)33019-3">13% less</a> total spending to <a href="https://datacenter.commonwealthfund.org/sites/default/files/2019-10/Blumberg_comparing_reform_options_building_ACA_single_payer_db.pdf">21% more</a>. They make different guesses about prices, how much care people would use, and what the plan would cover.</p>
          <ul className="hb-sources">{HEALTH_SOURCES.map(([what, who, url]) => <li key={what}><a href={url}>{what}</a><span>{who}</span></li>)}</ul>
        </Band>
      </main>
      <footer><div className="hb-in"><span>Your Health Bill is a <Link href="/">Calculate America</Link> tool.</span><span><Link href={TOOL_PATH}>Your Share</Link><a href="https://github.com/creatinglake/Calculate_America">Code</a></span></div></footer>
    </div>
  );
}
