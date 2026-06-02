import { ProjectStatus } from './types';

export const normalizeProjectStatus = (status: string): ProjectStatus => {
  switch (status.trim().toUpperCase()) {
    case 'ACTIVE':
    case 'IN_DEVELOPMENT':
    case 'EM_DESENVOLVIMENTO':
      return 'em_desenvolvimento';
    case 'COMPLETED':
    case 'CLOSED':
    case 'CONCLUIDO':
      return 'concluido';
    default:
      return 'pendente';
  }
};
