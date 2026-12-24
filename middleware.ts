import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * One address for the whole site. Vercel also serves production on extra *.vercel.app aliases
 * (e.g. the git-main one). A login there is a different site for the browser, so after iDEAL you
 * would come back logged out. Send every GET on another production host to the main address.
 */
function canonicalRedirect(request: NextRequest) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site || process.env.VERCEL_ENV !== 'production') return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  let canonical: URL;
  try { canonical = new URL(site); } catch { return null; }
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  if (!host || host === canonical.host) return null;
  if (!host.endsWith('.vercel.app') && !host.startsWith('www.')) return null;
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonical);
  return NextResponse.redirect(target, 308);
}

/** The owners' own way in. While the site is closed the normal login page is hidden, this one is not. Password and app code do the real protecting. */
const OWNER_LOGIN = '/inlogbrian';
/** Pages that stay reachable while the site is closed: the page itself, the admin area, payments and legal texts. */
const ALWAYS_OPEN = /^\/(binnenkort|api|auth|beveiliging|admin|wachtwoord-vergeten|wachtwoord-nieuw|privacy|voorwaarden|contact|robots\.txt|opengraph-image)(\/|$|\?)/;
const CHECK_EVERY_MS = 30_000;
/** Closed until the database says otherwise: when in doubt, nobody gets in. */
let siteOpen = { value: false, at: 0 };
const PREVIEW_COOKIE = 'sc_voorproef';

/** The switch in the admin area (table site_state). Asked at most every 30 seconds; if the database is silent, the last answer holds. */
async function isSiteOpen(url: string, key: string) {
  if (Date.now() - siteOpen.at < CHECK_EVERY_MS) return siteOpen.value;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/site_is_open`, {
      method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}', cache: 'no-store', signal: AbortSignal.timeout(2500),
    });
    if (res.ok) siteOpen = { value: (await res.json()) !== false, at: Date.now() };
  } catch { /* keep the last answer */ }
  return siteOpen.value;
}

/** The page every visitor gets while the site is closed, whatever address was asked for. */
function soonPage(request: NextRequest) {
  const soon = request.nextUrl.clone();
  soon.pathname = '/binnenkort';
  const page = NextResponse.rewrite(soon);
  page.headers.set('X-Robots-Tag', 'noindex');
  page.headers.set('Cache-Control', 'no-store');
  return page;
}

export async function middleware(request: NextRequest) {
  const moved = canonicalRedirect(request);
  if (moved) return moved;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

  const path = request.nextUrl.pathname;
  if (path.toLowerCase().replace(/\/$/, '') === OWNER_LOGIN) {
    const login = request.nextUrl.clone();
    login.pathname = '/inloggen';
    const page = NextResponse.rewrite(login, { request });
    page.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return page;
  }
  const open = await isSiteOpen(url, key);
  if (open && path === '/binnenkort') return NextResponse.redirect(new URL('/', request.url), 307);
  const closedHere = !open && !ALWAYS_OPEN.test(path);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const hasLogin = request.cookies.getAll().some((c) => c.name.startsWith('sb-') && c.name.includes('auth-token'));
  if (closedHere) {
    // A cookie alone proves nothing, anyone can make one. The database checks the login itself (admin plus app code) or the secret preview token.
    const token = request.cookies.get(PREVIEW_COOKIE)?.value ?? '';
    if (!hasLogin && !token) return soonPage(request);
    const check = Promise.resolve(supabase.rpc('closed_site_access', { p_token: token.slice(0, 64) })).then(({ data, error }) => !error && data === true, () => false);
    const allowed = await Promise.race([check, new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 4000))]);
    if (!allowed) return soonPage(request);
  }
  // Visitors without a login cookie never need Supabase here: public pages stay fast, even if Supabase is slow or down.
  if (!hasLogin) return response;
  // Refreshes the session cookie when needed, but never holds a page up for more than 4 seconds.
  await Promise.race([supabase.auth.getUser().catch(() => null), new Promise((resolve) => setTimeout(resolve, 4000))]);
  return response;
}

// Only real files skip the check, by folder. Not by extension: "/klus.png" would otherwise slip past the closed page.
export const config = {
  matcher: ['/((?!_next/static/|_next/image|favicon\\.ico$|icon\\.png$|apple-icon\\.png$|img/|fonts/).*)'],
};
