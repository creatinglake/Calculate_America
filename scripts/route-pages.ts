import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { ROUTES } from '../src/routes.ts';
import { DOMAIN, ORIGIN } from '../src/site.ts';

/** What the home page's <head> says instead of Your Share's: [in index.html, on the home page]. */
const HOME_HEAD = [
  ['<title>Your Share · Calculate America</title>', '<title>Calculate America</title>'],
  ['href="/favicon.svg"', 'href="/calculate-america.svg"'],
  ['See how the US economy divides its income and wealth, and what your income would be if it were divided differently.', 'Simple tools for exploring the economy. Put in your own numbers, try a different idea, and see what would change.'],
  ['What would you make if America divided its income differently?', 'See for yourself how America adds up'],
  ["Type in your income and see. Same country, same total income. Only the way it's shared changes.", 'Simple tools for exploring the economy with your own numbers.'],
  [`${ORIGIN}/your-share/`, `${ORIGIN}/`],
  ['/share.png', '/share-home.png'],
  ['Your Share, a calculator from Calculate America', 'Calculate America: a kitchen table with a pie, coffee and a calculator'],
] as const;

export function homeHead(html: string): string {
  return HOME_HEAD.reduce((out, [from, to]) => {
    if (!out.includes(from)) throw new Error(`route-pages: index.html no longer contains ${from}`);
    return out.replace(from, to);
  }, html);
}

/**
 * GitHub Pages has no SPA fallback. Copy index.html to every route path so
 * deep links load with a 200, and to 404.html for anything else. The home page
 * gets its own title, icon and link preview. CNAME tells GitHub the address.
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
      for (const { path } of ROUTES) {
        if (path === '/') continue;
        const dir = join(outDir, path);
        mkdirSync(dir, { recursive: true });
        copyFileSync(index, join(dir, 'index.html'));
      }
      copyFileSync(index, join(outDir, '404.html'));
      writeFileSync(index, homeHead(readFileSync(index, 'utf8')));
      writeFileSync(join(outDir, 'CNAME'), `${DOMAIN}\n`);
    },
  };
}
