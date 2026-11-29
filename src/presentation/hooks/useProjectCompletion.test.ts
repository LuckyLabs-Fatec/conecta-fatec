import { beforeEach, describe, expect, it, vi } from 'vitest';
import http from '@/presentation/lib/http';
import { completeProjectRequest, fetchShowcase } from './useProjectCompletion';

vi.mock('@/presentation/lib/http', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

beforeEach(() => {
  vi.mocked(http.get).mockReset();
  vi.mocked(http.post).mockReset();
});

describe('useProjectCompletion requests', () => {
  it('posts the completion as multipart form data', async () => {
    vi.mocked(http.post).mockResolvedValue({ data: { id: 'p1' } });

    await completeProjectRequest('p1', {
      completionSummary: 'resumo',
      technicalDetails: 'detalhes',
      outcome: 'UNSUCCESSFUL',
      publishToCommunity: false,
      photos: [],
      report: null,
    });

    const [url, body, config] = vi.mocked(http.post).mock.calls[0];
    expect(url).toBe('/projects/p1/complete');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('outcome')).toBe('UNSUCCESSFUL');
    expect(config).toEqual({ headers: { 'Content-Type': 'multipart/form-data' } });
  });

  it('loads the public showcase with pagination', async () => {
    vi.mocked(http.get).mockResolvedValue({ data: { items: [], page: 2, limit: 6, totalItems: 0, totalPages: 0 } });

    await expect(fetchShowcase(2, 6)).resolves.toMatchObject({ page: 2 });
    expect(http.get).toHaveBeenCalledWith('/projects/showcase', { params: { page: 2, limit: 6 } });
  });
});
