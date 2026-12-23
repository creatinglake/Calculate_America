/** The site's address. Everything else (CNAME, share links, link previews) follows from this line. */
export const DOMAIN = 'calculateamerica.com';
export const ORIGIN = `https://${DOMAIN}`;
/** The Your Share calculator's own page. */
export const TOOL_PATH = '/your-share/';
/** The Your Health Bill tool's page. */
export const HEALTH_PATH = '/your-health-bill/';

/** Before the home page existed, Your Share opened at "/" with links like /?split=1980. */
export function movedTo(path: string, search: string): string | null {
  return path === '/' && new URLSearchParams(search).has('split') ? `${TOOL_PATH}${search}` : null;
}
