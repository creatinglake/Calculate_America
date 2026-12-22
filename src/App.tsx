import { ROUTES, matchRoute, type RoutePath } from './routes';
import type { JSX } from 'react';
import { Link, useLocation, useScrollTopOnNavigate } from './app/router';
import { useTheme } from './app/theme';
import { Explore } from './pages/Explore';
import { Top } from './pages/Top';
import { Taxes } from './pages/Taxes';
import { Wealth } from './pages/Wealth';
import { Sources } from './pages/Sources';
import { About } from './pages/About';
import { Ethics } from './pages/Ethics';
import { Story } from './pages/Story';
import { Calculator } from './pages/Calculator';
import { Tradeoffs } from './pages/Tradeoffs';
import { Methods } from './pages/Methods';

// The more detailed pages stay reachable from the footer.
const NAV = ['/', '/methods/', '/about/'] as const;

const PAGES: Record<RoutePath, () => JSX.Element> = {
  '/': Calculator, '/story/': Story, '/explore/': Explore, '/top/': Top, '/taxes/': Taxes, '/wealth/': Wealth,
  '/tradeoffs/': Tradeoffs, '/methods/': Methods, '/ethics/': Ethics, '/sources/': Sources, '/about/': About,
};

export function App() {
  const { path } = useLocation();
  useScrollTopOnNavigate(path);
  const [theme, toggleTheme] = useTheme();
  const route = ROUTES.find((r) => r.path === matchRoute(path));
  const Page = route ? PAGES[route.path] : null;

  return (
    <>
      <header className="site">
        <div className="site-inner">
          <Link href="/" className="brand">
            <span className="mark" aria-hidden>
              <svg viewBox="0 0 20 20"><path d="M9 3a8 8 0 1 0 8 8H9z" /><path d="M11.5 1a7.5 7.5 0 0 1 7.5 7.5h-7.5z" /></svg>
            </span>
            <span className="brand-text">
              <span className="brand-tool">Your Share</span>
              <span className="brand-org">Calculate America</span>
            </span>
          </Link>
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
          Your Share is a Calculate America tool. Data: World Inequality Database (Piketty, Saez and Zucman); Auten and
          Splinter; Federal Reserve; BEA; BLS; IRS. See <Link href="/sources/">Sources</Link>,{' '}
          <Link href="/methods/">Methods</Link> and <Link href="/ethics/">The case</Link>.
        </p>
        <p>
          More detail: <Link href="/tradeoffs/">Trade-offs</Link>, <Link href="/story/">Story</Link>, <Link href="/explore/">Detailed calculator</Link>,{' '}
          <Link href="/top/">The top 1%</Link>, <Link href="/taxes/">Taxes</Link>, <Link href="/wealth/">Wealth</Link>.
        </p>
      </footer>
    </>
  );
}
