import { beforeEach, describe, expect, it, vi } from 'vitest';
import http from '@/presentation/lib/http';
import { useCreateProposal } from './useCreateProposal';

vi.mock('@tanstack/react-query', () => ({
  useMutation: vi.fn((options) => options),
  useQueryClient: vi.fn(() => ({ invalidateQueries: vi.fn() })),
}));

vi.mock('@/presentation/lib/http', () => ({
  default: {
    post: vi.fn(() => Promise.resolve({ data: {} })),
  },
}));

beforeEach(() => {
  vi.mocked(http.post).mockClear();
});

describe('useCreateProposal', () => {
  it('sends canonical API status when creating a proposal remotely', async () => {
    const mutation = useCreateProposal();

    await mutation.mutationFn({
      authorEmail: 'autor@example.com',
      data: {
        title: 'Horta comunitária',
        description: 'Descrição suficiente para uma proposta.',
        attachments: [],
        contact: {
          primaryPhone: '11999999999',
          primaryPhoneIsWhatsapp: true,
          secondaryEmail: '',
        },
      },
    });

    expect(http.post).toHaveBeenCalledWith('/proposals', expect.objectContaining({
      status: 'IN_REVIEW',
    }));
  });
});
