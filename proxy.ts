import { auth } from '@/auth';
import { resolvePostAuthRedirect, sanitizeCallbackUrl } from '@/lib/authRedirect';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as { role?: string })?.role;
  const { pathname } = req.nextUrl;

  const isAuthRoute =
    pathname.startsWith('/sign-in') ||
    pathname.startsWith('/sign-up') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/reset-password');
  const isAdminRoute = pathname.startsWith('/admin');
  const isAccountRoute = pathname.startsWith('/account');

  if (isAuthRoute && isLoggedIn) {
    const callbackUrl = sanitizeCallbackUrl(
      req.nextUrl.searchParams.get('callbackUrl'),
    );
    const targetUrl = resolvePostAuthRedirect(callbackUrl, userRole);
    return Response.redirect(new URL(targetUrl, req.nextUrl));
  }

  if (isAdminRoute && !isLoggedIn) {
    return Response.redirect(new URL('/sign-in?callbackUrl=/admin', req.nextUrl));
  }

  if (isAccountRoute && !isLoggedIn) {
    return Response.redirect(
      new URL(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`, req.nextUrl),
    );
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
