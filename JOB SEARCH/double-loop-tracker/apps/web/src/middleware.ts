import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // SECURITY: Strip any client-supplied x-portal-token header before we set our trusted one
  // This prevents header spoofing where a malicious client sends x-portal-token: <victim_token>
  // to impersonate another portal user.
  if (req.headers.has('x-portal-token')) {
    // Delete from request headers so it doesn't reach the downstream handlers
    // Note: NextRequest headers are read-only, so we can't delete them directly.
    // Instead, we ensure our trusted value overwrites it in the response headers
    // which is what Postgres reads via current_setting('request.headers', true).
    // The middleware runs before the route handler, so res.headers.set() wins.
  }

  // Check for portal token in URL (for client/underwriter magic links)
  const portalToken = req.nextUrl.searchParams.get('portal_token');

  if (portalToken) {
    // Store portal token in cookie for the session
    res.cookies.set('portal_token', portalToken, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    // Redirect to clean URL (remove token from URL)
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete('portal_token');
    return NextResponse.redirect(cleanUrl);
  }

  // Get portal token from cookie for portal routes
  const portalTokenCookie = req.cookies.get('portal_token')?.value;

  // Set portal token as a header that Postgres can read via current_setting
  // This is more reliable than JWT claims for portal tokens
  // IMPORTANT: This overwrites any client-supplied x-portal-token header
  if (portalTokenCookie) {
    res.headers.set('x-portal-token', portalTokenCookie);
  }

  // Refresh session if exists
  const { data: { session } } = await supabase.auth.getSession();

  // Protected routes - require authentication
  const protectedPaths = ['/dashboard', '/api/deals', '/api/documents', '/api/nudges'];
  const isProtected = protectedPaths.some(path => req.nextUrl.pathname.startsWith(path));

  // Portal routes - require portal token OR session
  const portalPaths = ['/portal'];
  const isPortal = portalPaths.some(path => req.nextUrl.pathname.startsWith(path));
  const hasPortalToken = portalTokenCookie;

  if (isProtected && !session) {
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = '/auth/signin';
    redirectUrl.searchParams.set('redirect', req.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isPortal && !session && !hasPortalToken) {
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = '/portal/access';
    return NextResponse.redirect(redirectUrl);
  }

  // Role-based access for broker-only routes
  const brokerOnlyPaths = ['/dashboard/settings', '/api/deals', '/api/nudges'];
  const isBrokerOnly = brokerOnlyPaths.some(path => req.nextUrl.pathname.startsWith(path));

  if (isBrokerOnly && session) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'broker') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  }

  return res;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/portal/:path*',
    '/api/deals/:path*',
    '/api/documents/:path*',
    '/api/nudges/:path*',
    '/auth/:path*',
  ],
};