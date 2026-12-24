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

export async function middleware(request: NextRequest) {
  const moved = canonicalRedirect(request);
  if (moved) return moved;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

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
  // Visitors without a login cookie never need Supabase here: public pages stay fast, even if Supabase is slow or down.
  if (!request.cookies.getAll().some((c) => c.name.startsWith('sb-') && c.name.includes('auth-token'))) return response;
  // Refreshes the session cookie when needed, but never holds a page up for more than 4 seconds.
  await Promise.race([supabase.auth.getUser().catch(() => null), new Promise((resolve) => setTimeout(resolve, 4000))]);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|woff2)$).*)'],
};
