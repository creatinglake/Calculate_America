/** /health-bill/ : the healthcare tool. A draft, not linked from the rest of the site yet. */
import { useState } from 'react';
import { Link } from '../app/router';
import { HEALTH_SOURCES } from '../data/healthcare';
import { Compare } from '../healthbill/Compare';
import { GettingSick } from '../healthbill/GettingSick';
import { History } from '../healthbill/History';
import { Band } from '../healthbill/parts';
import { Rebuild } from '../healthbill/Rebuild';
import { Studies } from '../healthbill/Studies';
import { YourBill } from '../healthbill/YourBill';
import { typical } from '../model/healthBill';
import '../health-bill.css';

export function HealthBill() {
  const [home, setHome] = useState(() => typical('average', 'one'));
  return (
    <div className="hb">
      <header><div className="hb-in">
        <Link className="hb-logo" href="/health-bill/"><img src="/health-bill.svg" alt="" width="36" height="36" />Your Health Bill</Link>
        <Link href="/">Calculate America</Link>
      </div></header>
      <main>
        <YourBill size={home.size} setSize={(s) => setHome(typical(home.coverage, s))} />
        <Compare home={home} set={setHome} />
        <History />
        <Rebuild home={home} set={setHome} />
        <GettingSick />
        <Studies />
        <Band title="Where the numbers come from">
          <ul className="hb-sources">{HEALTH_SOURCES.map(([what, who, url]) => <li key={what}><a href={url}>{what}</a><span>{who}</span></li>)}</ul>
        </Band>
      </main>
      <footer><div className="hb-in"><span>Your Health Bill is a <Link href="/">Calculate America</Link> tool.</span></div></footer>
    </div>
  );
}
