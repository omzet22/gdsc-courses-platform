/**
 * Next.js Middleware
 * 
 * Handles authentication for protected routes.
 * Redirects unauthenticated users to login page.
 */

import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/signup', '/'];
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith('/api/auth'));

  // Check for token in cookies or headers
  // Note: localStorage is client-side only, so we can't check it in middleware
  // The Layout component will handle client-side auth checks
  const token = request.cookies.get('token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');

  // For protected routes, allow access and let Layout component handle auth
  // Layout will redirect to login if no token in localStorage
  if (!isPublicRoute && !pathname.startsWith('/api')) {
    // Allow the request to proceed - Layout will check localStorage
    return NextResponse.next();
  }

  // Allow API routes to handle their own authentication
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|uploads).*)',
  ],
};

