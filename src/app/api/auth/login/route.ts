import { NextResponse } from 'next/server';

import {
  AUTH_COOKIE_KEY,
  AUTH_COOKIE_MAX_AGE,
  encodeAuthSession,
  type AuthSession,
} from '@/presentation/lib/auth-session';

const getApiBaseUrl = () => process.env.CONECTA_FATEC_URL
  ?? process.env.NEXT_PUBLIC_CONECTA_FATEC_URL
  ?? '';

export async function POST(request: Request) {
  const apiBaseUrl = getApiBaseUrl();

  if (!apiBaseUrl) {
    return NextResponse.json({ message: 'API URL is not configured' }, { status: 500 });
  }

  const response = await fetch(new URL('/auth/login', apiBaseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: await request.text(),
  });

  const payload = await response.json();
  const nextResponse = NextResponse.json(payload, { status: response.status });

  if (response.ok && payload?.accessToken && payload?.user) {
    nextResponse.headers.set(
      'Set-Cookie',
      `${AUTH_COOKIE_KEY}=${encodeAuthSession(payload as AuthSession)}; Path=/; Max-Age=${AUTH_COOKIE_MAX_AGE}; SameSite=Lax`,
    );
  }

  return nextResponse;
}
