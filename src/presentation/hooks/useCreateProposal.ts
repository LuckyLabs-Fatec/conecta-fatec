import { useMutation, useQueryClient } from '@tanstack/react-query';

import { SuggestionSchema } from '@/domain/ideas/schemas/suggestion.schema';
import http from '@/presentation/lib/http';

type CreateProposalVariables = {
  data: SuggestionSchema;
  authorEmail: string;
};

export type CreateProposalResult = {
  proposal: { id?: string } & Record<string, unknown>;
  /** Set when the proposal was created but its attachments could not be stored. */
  attachmentsError: string | null;
};

/** Sends the files as multipart to the API, which stores them with the proposal. */
export const uploadProposalAttachments = async (proposalId: string, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));

  // The client defaults to JSON; multipart lets the browser set the boundary.
  const response = await http.post(`/proposals/${proposalId}/files`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
};

export const useCreateProposal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ data, authorEmail }: CreateProposalVariables): Promise<CreateProposalResult> => {
      const response = await http.post('/proposals', {
        title: data.title,
        description: data.description,
        submissionDate: new Date().toISOString(),
        status: 'IN_REVIEW',
        attachments: '',
        optionalContactPhone: data.contact.primaryPhone,
        optionalContactPhoneIsWhats: data.contact.primaryPhoneIsWhatsapp,
        optionalContactEmail: data.contact.secondaryEmail || '',
        authorEmail,
      });

      const proposal = response.data ?? {};
      const files = data.attachments ?? [];
      let attachmentsError: string | null = null;

      if (files.length > 0) {
        try {
          if (!proposal.id) {
            throw new Error('A API não retornou o identificador da proposta');
          }

          await uploadProposalAttachments(proposal.id, files);
        } catch (error) {
          attachmentsError = error instanceof Error ? error.message : 'Falha ao enviar os anexos';
        }
      }

      return { proposal, attachmentsError };
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['my-proposals', variables.authorEmail] });
      queryClient.invalidateQueries({ queryKey: ['my-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['projects-dashboard'] });
    },
  });
};
