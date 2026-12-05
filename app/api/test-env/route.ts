import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID ? 'present' : 'missing',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? 'present' : 'missing',
    googleClientSecretFallback: process.env.GOOGLE_CLIENT_SECRET_FALLBACK ? 'present' : 'missing',
    env: process.env.NODE_ENV,
  });
}
