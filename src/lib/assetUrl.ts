const rawBase = import.meta.env.BASE_URL || '/';
const BASE_URL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

/**
 * Resolves a root-relative asset path against Vite's configured base URL so
 * assets work both on root domains (`/`) and GitHub Pages subpaths (`/repo/`).
 */
export function withBase(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${BASE_URL}${clean}`;
}

/**
 * Strips Vite's base prefix from `window.location.pathname` so client-side
 * route matching works identically on root domains and subpaths.
 */
export function stripBase(pathname: string): string {
  if (BASE_URL === '/') return pathname || '/';
  const baseNoTrailing = BASE_URL.slice(0, -1);
  if (pathname === baseNoTrailing || pathname === BASE_URL) {
    return '/';
  }
  if (pathname.startsWith(BASE_URL)) {
    return `/${pathname.slice(BASE_URL.length)}`;
  }
  return pathname || '/';
}

/**
 * Builds a browser pathname for a client-side route (`/`, `/menu`, `/cerita`)
 * prefixed with Vite's base URL.
 */
export function joinBase(routePath: string): string {
  const clean = routePath.replace(/^\/+/, '');
  return clean ? `${BASE_URL}${clean}` : BASE_URL;
}
