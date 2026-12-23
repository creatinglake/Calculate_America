import { ROUTES, matchRoute, type RoutePath } from './routes';
import { useEffect, type JSX } from 'react';
import { Link, useLocation, useScrollTopOnNavigate } from './app/router';
import { useTheme } from './app/theme';
import { Explore } from './pages/Explore';
import { Top } from './pages/Top';
import { Taxes } from './pages/Taxes';
import { Wealth } from './pages/Wealth';
import { Sources } from './pages/Sources';
import { About } from './pages/About';
import { Story } from './pages/Story';
import { Calculator } from './pages/Calculator';
import { HealthBill } from './pages/HealthBill';
import { Home } from './pages/Home';
import { Tradeoffs } from './pages/Tradeoffs';
import { Methods } from './pages/Methods';

// The more detailed pages stay reachable from the footer.
const NAV = ['/your-share/', '/your-health-bill/', '/methods/', '/about/'] as const;

const PAGES: Record<RoutePath, () => JSX.Element> = {
  '/': Home, '/your-share/': Calculator, '/your-health-bill/': HealthBill, '/story/': Story, '/explore/': Explore, '/top/': Top, '/taxes/': Taxes, '/wealth/': Wealth,
  '/tradeoffs/': Tradeoffs, '/methods/': Methods, '/sources/': Sources, '/about/': About,
};

export function App() {
  const { path } = useLocation();
  useScrollTopOnNavigate(path);
  const [theme, toggleTheme] = useTheme();
  const route = ROUTES.find((r) => r.path === matchRoute(path));
  const Page = route ? PAGES[route.path] : null;
  const home = route?.path === '/';
  const health = route?.path === '/your-health-bill/';

  // Each page's file already says this; it changes here when moving between them.
  useEffect(() => {
    document.title = home ? 'Calculate America' : health ? 'Your Health Bill · Calculate America' : 'Your Share · Calculate America';
    document.querySelector('link[rel="icon"]')?.setAttribute('href', home ? '/calculate-america.svg' : health ? '/health-bill.svg' : '/favicon.svg');
  }, [home, health]);

  if (home) return <Home />;
  if (health) return <HealthBill />;

  return (
    <>
      <header className="site">
        <div className="site-inner">
          <div className="brand">
            <Link href="/your-share/" className="mark" aria-label="Your Share">
              <svg aria-hidden viewBox="0 0 20 20"><path d="M9 3a8 8 0 1 0 8 8H9z" /><path d="M11.5 1a7.5 7.5 0 0 1 7.5 7.5h-7.5z" /></svg>
            </Link>
            <span className="brand-text">
              <Link href="/your-share/" className="brand-tool">Your Share</Link>
              <Link href="/" className="brand-org">Calculate America</Link>
            </span>
          </div>
          <nav aria-label="Main">
            <ul>
              {NAV.map((p) => {
                const r = ROUTES.find((x) => x.path === p)!;
                return (
                  <li key={p}>
                    <Link href={p} aria-current={r === route ? 'page' : undefined}>{r.title}</Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </header>
      <main className="page">
        {Page ? (
          <Page />
        ) : (
          <div className="intro">
            <h1>Page not found</h1>
            <p className="dek">There is no page at this address. <Link href="/">Go to the start</Link>.</p>
          </div>
        )}
      </main>
      <footer className="site-foot">
        <p>
          Your Share is a <Link href="/">Calculate America</Link> tool, like <Link href="/your-health-bill/">Your Health Bill</Link>. Data: World Inequality Database (Piketty, Saez and Zucman); Auten and
          Splinter; Federal Reserve; BEA; BLS; IRS. See <Link href="/sources/">Sources</Link> and{' '}
          <Link href="/methods/">Methods</Link>.
        </p>
        <p>
          More detail: <Link href="/tradeoffs/">Trade-offs</Link>, <Link href="/story/">Story</Link>, <Link href="/explore/">Detailed calculator</Link>,{' '}
          <Link href="/top/">The top 1%</Link>, <Link href="/taxes/">Taxes</Link>, <Link href="/wealth/">Wealth</Link>.
        </p>
      </footer>
    </>
  );
}
