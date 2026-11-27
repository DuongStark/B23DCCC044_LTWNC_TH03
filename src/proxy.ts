import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { can } from '@/lib/permissions';

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;

  if (!session?.user) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && !can(session.user.role, 'post:moderate')) {
    return NextResponse.redirect(new URL('/forbidden', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/my-posts/:path*', '/admin/:path*'],
};
