import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const redirectUri = process.env.DISCORD_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    console.error('Missing Discord OAuth configuration');
    return NextResponse.redirect('/voting?error=oauth_config');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify guilds guilds.members.read',
  });

  const oauthUrl = `https://discord.com/api/oauth2/authorize?${params}`;
  return NextResponse.redirect(oauthUrl);
}
