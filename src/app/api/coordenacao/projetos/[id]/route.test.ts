import { describe, expect, it } from 'vitest';
import { POST } from './route';

const createPostRequest = (body: unknown) => new Request('http://localhost/api/coordenacao/projetos/101', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const context = { params: Promise.resolve({ id: '101' }) };

describe('POST /api/coordenacao/projetos/[id]', () => {
  it.each([
    [{ action: 'validar' }, 'pendente'],
    [{ action: 'backlog' }, 'pendente'],
    [{
      action: 'direcionar',
      curso: 'DSM',
      turma: '1A',
      semestre: '1',
      professor: 'Ada',
    }, 'em_desenvolvimento'],
  ])('maps coordination action to a valid front project status', async (body, status) => {
    const response = await POST(createPostRequest(body), context);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ id: '101', status });
  });
});
