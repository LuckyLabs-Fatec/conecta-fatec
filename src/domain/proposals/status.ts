import { ProposalStatus } from './types';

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
