import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const error = req.nextUrl.searchParams.get('error');

  console.log('Discord callback received:', { code: !!code, error });

  // Get the base URL for redirects
  const baseUrl = process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : process.env.NODE_ENV === 'production'
    ? 'https://cult-tarde-discord-voting-nextjs.vercel.app'
    : 'http://localhost:3000';

  if (error) {
    console.error('Discord OAuth error:', error);
    return NextResponse.redirect(`${baseUrl}/voting?error=oauth_failed`);
  }

  if (!code) {
    console.error('No code received in callback');
    return NextResponse.redirect(`${baseUrl}/voting?error=no_code`);
  }

  try {
    console.log('Starting token exchange...');
    
    // Exchange code for token
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.DISCORD_REDIRECT_URI!,
      }),
    });

    console.log('Token response status:', tokenRes.status);

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      console.error('Token exchange failed:', errorText);
      return NextResponse.redirect(`${baseUrl}/voting?error=token_exchange`);
    }

    const tokenData = await tokenRes.json();
    console.log('Token exchange successful');

    const { access_token } = tokenData;

    // Get user info
    console.log('Fetching user info...');
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!userRes.ok) {
      const errorText = await userRes.text();
      console.error('User fetch failed:', errorText);
      return NextResponse.redirect(`${baseUrl}/voting?error=user_fetch`);
    }

    const user = await userRes.json();
    console.log('User info fetched:', user.username);

    // Check guild membership
    console.log('Checking guild membership...');
    const guildRes = await fetch(`https://discord.com/api/users/@me/guilds`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (!guildRes.ok) {
      const errorText = await guildRes.text();
      console.error('Guild fetch failed:', errorText);
      return NextResponse.redirect(`${baseUrl}/voting?error=guild_fetch`);
    }

    const guilds = await guildRes.json();
    console.log('User guilds:', guilds.map((g: any) => ({ id: g.id, name: g.name })));
    console.log('Looking for guild ID:', process.env.DISCORD_GUILD_ID);
    const isInGuild = guilds.some((g: any) => g.id === process.env.DISCORD_GUILD_ID);
    console.log('Guild membership check:', { isInGuild, guildCount: guilds.length, targetGuildId: process.env.DISCORD_GUILD_ID });

    let hasRole = false;
    if (isInGuild && process.env.DISCORD_BOT_TOKEN) {
      try {
        console.log('Checking user role...');
        // Get detailed member info with bot token
        const memberRes = await fetch(
          `https://discord.com/api/guilds/${process.env.DISCORD_GUILD_ID}/members/${user.id}`,
          {
            headers: {
              Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
            },
          }
        );

        if (memberRes.ok) {
          const member = await memberRes.json();
          hasRole = member.roles.includes(process.env.DISCORD_ROLE_ID!);
          console.log('Role check result:', { hasRole, roles: member.roles });
        } else {
          console.error('Member fetch failed:', await memberRes.text());
        }
      } catch (error) {
        console.error('Role check failed:', error);
      }
    } else {
      console.log('Skipping role check:', { isInGuild, hasBotToken: !!process.env.DISCORD_BOT_TOKEN });
    }

    // Set auth cookie
    const authData = { 
      user, 
      hasRole, 
      isInGuild,
      authenticated: true 
    };
    
    console.log('Setting auth cookie:', { hasRole, isInGuild });
    
    cookies().set('discord_auth', JSON.stringify(authData), { 
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return NextResponse.redirect(`${baseUrl}/voting?success=discord_connected`);

  } catch (error) {
    console.error('Discord OAuth callback error:', error);
    return NextResponse.redirect(`${baseUrl}/voting?error=callback_failed`);
  }
}
