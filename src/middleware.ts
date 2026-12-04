import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Admin routes require authentication
    if (path.startsWith('/admin') && !path.startsWith('/admin/login')) {
      if (!token) {
        const url = new URL('/admin/login', req.url);
        url.searchParams.set('callbackUrl', path);
        return NextResponse.redirect(url);
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        
        // Allow public access to login page
        if (path === '/admin/login') {
          return true;
        }

        // Admin routes require token
        if (path.startsWith('/admin')) {
          return !!token;
        }

        // Public routes allowed
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/admin/:path*',
  ],
};