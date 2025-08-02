// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('discord_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // You can call Discord API here to verify guild/role
  // (e.g., GET https://discord.com/api/users/@me/guilds)
  // Add your logic here...

  return NextResponse.next();
}

export const config = {
  matcher: ['/protected/:path*'], // run on routes that require auth
};

