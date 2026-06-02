import { describe, expect, it } from 'vitest';
import { POST } from './route';

const createPostRequest = (body: unknown) => new Request('http://localhost/api/ideias-simples/101/review', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const context = { params: Promise.resolve({ id: '101' }) };

describe('POST /api/ideias-simples/[id]/review', () => {
  it.each([
    [{ action: 'approve' }, 'aprovado'],
    [{ action: 'reject', message: 'motivo válido' }, 'rejeitado'],
    [{ action: 'request_info', message: 'mais detalhes' }, 'em_analise'],
  ])('maps review action to proposal status', async (body, status) => {
    const response = await POST(createPostRequest(body), context);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ id: '101', status });
  });
});
