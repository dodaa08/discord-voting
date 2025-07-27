import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Allow access only to maintenance page and its assets
  const { pathname } = request.nextUrl;
  
  // Allow maintenance page and essential assets
  if (
    pathname === '/maintenance' ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/icon') ||
    pathname === '/maintenance-bg.jpg' ||
    pathname === '/cultLogo.jpg'
  ) {
    return NextResponse.next();
  }

  // Admin bypass for testing (secret parameter)
  const url = request.nextUrl.clone();
  if (url.searchParams.get('admin') === 'cult2025') {
    return NextResponse.next();
  }

  // Redirect all other requests to maintenance page
  url.pathname = '/maintenance';
  url.search = ''; // Clear any query parameters
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
