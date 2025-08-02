import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const cookieStore = cookies();
    const discordAuth = cookieStore.get('discord_auth');

    if (!discordAuth) {
      return NextResponse.json({
        authenticated: false,
        hasRole: false,
        isInGuild: false
      });
    }

    const authData = JSON.parse(discordAuth.value);
    
    return NextResponse.json({
      authenticated: authData.authenticated || false,
      hasRole: authData.hasRole || false,
      isInGuild: authData.isInGuild || false,
      user: authData.user || null
    });

  } catch (error) {
    console.error('Auth status check failed:', error);
    return NextResponse.json({
      authenticated: false,
      hasRole: false,
      isInGuild: false
    });
  }
} 