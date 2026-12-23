import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { ROUTES } from '../src/routes.ts';
import { DOMAIN, ORIGIN } from '../src/site.ts';

/** The parts of index.html's <head> that change from page to page, as Your Share has them. */
const YOUR_SHARE = {
  title: '<title>Your Share · Calculate America</title>',
  icon: 'href="/favicon.svg"',
  description: 'See how the US economy divides its income and wealth, and what your income would be if it were divided differently.',
  shareTitle: 'content="Your Share: what would you make?"',
  shareText: "America used to split its income more evenly. Type in yours to see how much you'd make if it still did.",
  url: `${ORIGIN}/your-share/`,
  image: '/share-your-share.png',
  imageAlt: 'content="Your Share: America used to split its income more evenly. What would you make if it still did?"',
};
/** The same parts for the pages with their own title, icon and link preview. */
const HEADS: Record<string, typeof YOUR_SHARE> = {
  '/': {
    title: '<title>Calculate America</title>',
    icon: 'href="/calculate-america.svg"',
    description: 'Simple tools for exploring the economy. Put in your own numbers, try a different idea, and see what would change.',
    shareTitle: 'content="See for yourself how America adds up"',
    shareText: 'Simple tools for exploring the economy with your own numbers.',
    url: `${ORIGIN}/`,
    image: '/share-home.png',
    imageAlt: 'content="Calculate America: a kitchen table with a pie, coffee and a calculator"',
  },
  '/your-health-bill/': {
    title: '<title>Your Health Bill · Calculate America</title>',
    icon: 'href="/health-bill.svg"',
    description: 'See what healthcare really costs in the US, who pays for it, how other countries do it, and what you might pay under a different system.',
    shareTitle: 'content="Your Health Bill: what would you pay?"',
    shareText: 'The US spends about $16,700 per person on healthcare, far more than countries that cover everyone. See what you might pay under a different system.',
    url: `${ORIGIN}/your-health-bill/`,
    image: '/share-health.png',
    imageAlt: 'content="Your Health Bill: we spend about $16,700 per person on healthcare. What would you pay under a different system?"',
  },
};

export function headFor(path: string, html: string): string {
  const head = HEADS[path];
  if (!head) return html;
  return (Object.keys(YOUR_SHARE) as (keyof typeof YOUR_SHARE)[]).reduce((out, key) => {
    if (!out.includes(YOUR_SHARE[key])) throw new Error(`route-pages: index.html no longer contains ${YOUR_SHARE[key]}`);
    return out.replace(YOUR_SHARE[key], () => head[key]);
  }, html);
}

/**
 * GitHub Pages has no SPA fallback. Copy index.html to every route path so
 * deep links load with a 200, and to 404.html for anything else. The home page
 * and Your Health Bill get their own title, icon and link preview. CNAME tells GitHub the address.
 */
export function routePages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'route-pages',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    transformIndexHtml: (html) => html.replaceAll('__ORIGIN__', ORIGIN),
    writeBundle() {
      const index = join(outDir, 'index.html');
      if (!existsSync(index)) this.error(`route-pages: ${index} was not written`);
      const html = readFileSync(index, 'utf8');
      for (const { path } of ROUTES) {
        if (path === '/') continue;
        const dir = join(outDir, path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), headFor(path, html));
      }
      copyFileSync(index, join(outDir, '404.html'));
      writeFileSync(index, headFor('/', html));
      writeFileSync(join(outDir, 'CNAME'), `${DOMAIN}\n`);
    },
  };
}
