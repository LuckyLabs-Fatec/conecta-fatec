import { beforeEach, describe, expect, it, vi } from 'vitest';

const importRoute = async () => import('./route');

const createLoginRequest = () => new Request('http://localhost/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'society@example.com', password: 'society123' }),
});

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('POST /api/auth/login', () => {
  it('sets the auth cookie from a successful backend login before returning the session', async () => {
    vi.stubEnv('NEXT_PUBLIC_CONECTA_FATEC_URL', 'http://localhost:8080');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      accessToken: 'token',
      user: {
        id: '1',
        email: 'society@example.com',
        role: 'SOCIETY',
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })));

    const { POST } = await importRoute();
    const response = await POST(createLoginRequest());

    expect(response.status).toBe(200);
    expect(response.headers.get('set-cookie')).toContain('conecta-fatec-auth=');
    expect(response.headers.get('set-cookie')).toContain('Path=/');
    await expect(response.json()).resolves.toMatchObject({
      accessToken: 'token',
      user: { email: 'society@example.com', role: 'SOCIETY' },
    });
  });

  it('forwards backend login failures without setting the auth cookie', async () => {
    vi.stubEnv('NEXT_PUBLIC_CONECTA_FATEC_URL', 'http://localhost:8080');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      message: 'Invalid credentials',
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })));

    const { POST } = await importRoute();
    const response = await POST(createLoginRequest());

    expect(response.status).toBe(401);
    expect(response.headers.get('set-cookie')).toBeNull();
    await expect(response.json()).resolves.toEqual({ message: 'Invalid credentials' });
  });
});
