import { describe, expect, it } from 'vitest';
import { GET } from './route';

describe('GET /api/coordenacao/projetos', () => {
  it('returns only valid front project statuses', async () => {
    const response = await GET();
    const projects = await response.json() as Array<{ status: string }>;

    expect(response.status).toBe(200);
    expect(projects).not.toHaveLength(0);
    expect(projects.every(({ status }) => (
      ['pendente', 'em_desenvolvimento', 'concluido'].includes(status)
    ))).toBe(true);
  });
});
