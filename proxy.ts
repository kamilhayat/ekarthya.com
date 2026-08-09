import { auth } from '@/auth';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as any)?.role;
  const { pathname } = req.nextUrl;

  const isAuthRoute =
    pathname.startsWith('/sign-in') || pathname.startsWith('/sign-up');
  const isAdminRoute = pathname.startsWith('/admin');

  // 1. Auth routes redirect for already logged in users
  if (isAuthRoute && isLoggedIn) {
    const targetUrl = userRole === 'admin' ? '/admin' : '/';
    return Response.redirect(new URL(targetUrl, req.nextUrl));
  }

  // 2. Role-Based Access Control (RBAC): Guard /admin routes for admin role only
  if (isAdminRoute) {
    if (!isLoggedIn) {
      return Response.redirect(new URL('/sign-in', req.nextUrl));
    }
    if (userRole !== 'admin') {
      return Response.redirect(new URL('/', req.nextUrl));
    }
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
