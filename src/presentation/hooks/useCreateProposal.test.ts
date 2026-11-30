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

  it('uploads selected files as multipart to the created proposal', async () => {
    vi.mocked(http.post).mockResolvedValueOnce({ data: { id: 'proposal-1' } });
    const mutation = useCreateProposal();
    const file = new File(['%PDF-1'], 'doc.pdf', { type: 'application/pdf' });

    const result = await mutation.mutationFn({
      authorEmail: 'autor@example.com',
      data: {
        title: 'Horta comunitária',
        description: 'Descrição suficiente para uma proposta.',
        attachments: [file],
        contact: { primaryPhone: '11999999999', primaryPhoneIsWhatsapp: false, secondaryEmail: '' },
      },
    });

    expect(http.post).toHaveBeenLastCalledWith(
      '/proposals/proposal-1/files',
      expect.any(FormData),
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    const formData = vi.mocked(http.post).mock.lastCall?.[1] as FormData;
    expect(formData.getAll('files')).toHaveLength(1);
    expect(result.attachmentsError).toBeNull();
  });

  it('keeps the proposal and reports when the upload fails', async () => {
    vi.mocked(http.post)
      .mockResolvedValueOnce({ data: { id: 'proposal-1' } })
      .mockRejectedValueOnce(new Error('Arquivo muito grande'));
    const mutation = useCreateProposal();

    const result = await mutation.mutationFn({
      authorEmail: 'autor@example.com',
      data: {
        title: 'Horta comunitária',
        description: 'Descrição suficiente para uma proposta.',
        attachments: [new File(['x'], 'a.pdf', { type: 'application/pdf' })],
        contact: { primaryPhone: '11999999999', primaryPhoneIsWhatsapp: false, secondaryEmail: '' },
      },
    });

    expect(result.attachmentsError).toBe('Arquivo muito grande');
  });
});
