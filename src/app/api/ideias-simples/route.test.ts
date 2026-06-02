import { beforeEach, describe, expect, it, vi } from 'vitest';

const importRoute = async () => import('./route');
const importDb = async () => import('@/lib/mock/db');

const createPutRequest = (body: unknown) => new Request('http://localhost/api/ideias-simples', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

beforeEach(() => {
  delete (globalThis as typeof globalThis & { conectaFatecMockDb?: unknown }).conectaFatecMockDb;
  vi.resetModules();
});

describe('PUT /api/ideias-simples', () => {
  it('rejects legacy assignment status without persisting it', async () => {
    const { PUT } = await importRoute();
    const response = await PUT(createPutRequest({ id: '101', status: 'atribuida' }));
    const db = await importDb();

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid proposal status' });
    expect(db.findProposal('101')?.status).toBe('em_analise');
  });

  it('accepts and persists canonical proposal status', async () => {
    const { PUT } = await importRoute();
    const response = await PUT(createPutRequest({ id: '101', status: 'aprovado' }));
    const db = await importDb();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ id: '101', status: 'aprovado' });
    expect(db.findProposal('101')?.status).toBe('aprovado');
  });
});
