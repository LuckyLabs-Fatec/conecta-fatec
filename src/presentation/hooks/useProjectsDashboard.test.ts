import { beforeEach, describe, expect, it, vi } from 'vitest';
import http from '@/presentation/lib/http';
import { useProjectsDashboard } from './useProjectsDashboard';

const mutationOptions: Array<{ mutationFn: (variables: never) => Promise<unknown> }> = [];

vi.mock('@tanstack/react-query', () => ({
  useMutation: vi.fn((options) => {
    mutationOptions.push(options);
    return { mutateAsync: options.mutationFn };
  }),
  useQuery: vi.fn(() => ({ data: undefined, error: null, isFetching: false, isLoading: false })),
  useQueryClient: vi.fn(() => ({ invalidateQueries: vi.fn() })),
}));

vi.mock('@/presentation/lib/http', () => ({
  default: {
    put: vi.fn(),
  },
}));

const options = {
  activeTab: 'projects' as const,
  canListProjects: true,
  canListAllProposals: true,
  enabled: false,
  hasUser: true,
  page: 1,
  pageSize: 10,
};

beforeEach(() => {
  mutationOptions.length = 0;
  vi.mocked(http.put).mockReset();
});

describe('useProjectsDashboard mutations', () => {
  it('serializes project UI status before PUT', async () => {
    const dashboard = useProjectsDashboard(options);

    await dashboard.updateProjectStatus({ projectId: '42', status: 'em_desenvolvimento' });

    expect(http.put).toHaveBeenCalledWith('/projects/42', { status: 'IN_DEVELOPMENT' });
  });

  it('serializes proposal UI status before PUT and preserves mediatorNotes', async () => {
    const dashboard = useProjectsDashboard(options);

    await dashboard.updateProposalStatus({
      proposalId: '84',
      status: 'em_analise',
      message: 'compatibilidade atual',
    });

    expect(http.put).toHaveBeenCalledWith('/proposals/84', {
      status: 'IN_REVIEW',
      mediatorNotes: 'compatibilidade atual',
    });
  });
});
