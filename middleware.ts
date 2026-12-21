import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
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
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)'],
};
