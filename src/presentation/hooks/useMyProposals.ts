import { useQuery } from '@tanstack/react-query';
import { ApiProposal, mapApiProposal as mapProposal } from '@/domain/proposals/mapper';
import http from '@/presentation/lib/http';
import { Proposal } from '@/domain/proposals/types';

const API_MY_PROPOSALS = '/proposals/mine';

type ProposalApiResponse = {
  items: ApiProposal[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

interface UseMyProposalsOptions {
  enabled?: boolean;
  authorEmail?: string;
}

interface UseMyProposalsResult {
  proposals: Proposal[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useMyProposals = ({ enabled = true, authorEmail }: UseMyProposalsOptions = {}): UseMyProposalsResult => {
  const query = useQuery({
    queryKey: ['my-proposals', authorEmail],
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutos
    gcTime: 1000 * 60 * 10, // 10 minutos
    retry: 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const response = await http.get<ProposalApiResponse>(API_MY_PROPOSALS, {
        params: {
          page: 1,
          limit: 100,
          email: authorEmail,
        },
      });

      return response.data.items.map(mapProposal);
    },
  });

  return {
    proposals: query.data ?? [],
    loading: query.isLoading || query.isFetching,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => {
      query.refetch();
    },
  };
};
