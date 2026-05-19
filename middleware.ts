import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Runs in Edge Runtime — must NOT import Prisma or Node.js-only modules.
// Use getToken to verify the JWT directly without touching the DB.
export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const publicRoutes = ['/login', '/simulator', '/tablet'];
  const isPublic = publicRoutes.some(
    (r) => req.nextUrl.pathname === r || req.nextUrl.pathname.startsWith(r + '/')
  );

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  if (token && req.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/panel', req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};
