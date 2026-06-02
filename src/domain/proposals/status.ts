import { ProposalStatus } from './types';

type ApiProposalStatus = 'PRE_APPROVED' | 'APPROVED' | 'REJECTED' | 'IN_REVIEW';

const PROPOSAL_STATUS_TO_API: Record<ProposalStatus, ApiProposalStatus> = {
  pre_aprovado: 'PRE_APPROVED',
  aprovado: 'APPROVED',
  rejeitado: 'REJECTED',
  em_analise: 'IN_REVIEW',
};

export const normalizeProposalStatus = (status: string): ProposalStatus => {
  switch (status.trim().toUpperCase()) {
    case 'PRE_APPROVED':
    case 'PRE_APROVADO':
      return 'pre_aprovado';
    case 'APPROVED':
    case 'APROVADA':
    case 'APROVADO':
    case 'ASSIGNED':
    case 'ATRIBUIDA':
      return 'aprovado';
    case 'REJECTED':
    case 'REJEITADA':
    case 'REJEITADO':
      return 'rejeitado';
    default:
      return 'em_analise';
  }
};

export const serializeProposalStatus = (status: ProposalStatus): ApiProposalStatus => (
  PROPOSAL_STATUS_TO_API[status]
);
