import { NextRequest, NextResponse } from 'next/server';

// Google OAuth callback endpoint
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.json({ error: 'OAuth error from Google', details: error }, { status: 400 });
    }

    if (!code) {
      return NextResponse.json({ error: 'No authorization code received' }, { status: 400 });
    }

    // Build redirect URI from request
    const redirectUri = `${request.nextUrl.origin}/api/auth/callback/google`;
    
    // Use environment variable or fallback to secondary variable
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET_FALLBACK || '';
    const clientId = process.env.GOOGLE_CLIENT_ID || '';

    if (!clientId || !clientSecret) {
      return NextResponse.json({ 
        error: 'Missing credentials',
        clientId: clientId ? 'present' : 'missing',
        clientSecret: clientSecret ? 'present' : 'missing'
      }, { status: 500 });
    }

    // Exchange authorization code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      return NextResponse.json({ error: 'Token error', details: tokenData }, { status: 400 });
    }

    // Get user info from Google
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    const userInfo = await userInfoResponse.json();

    // Create or get user in your system
    // For now, redirect to register with the user info
    const params = new URLSearchParams({
      email: userInfo.email,
      name: userInfo.name,
      google_id: userInfo.id,
      picture: userInfo.picture,
    });

    const redirectUrl = `${request.nextUrl.origin}/register?${params.toString()}`;
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    return NextResponse.json({ 
      error: 'Google OAuth error',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack'
    }, { status: 500 });
  }
}
