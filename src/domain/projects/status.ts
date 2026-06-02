import { ProjectStatus } from './types';

type ApiProjectStatus = 'IN_DEVELOPMENT' | 'PENDING' | 'COMPLETED';

const PROJECT_STATUS_TO_API: Record<ProjectStatus, ApiProjectStatus> = {
  pendente: 'PENDING',
  em_desenvolvimento: 'IN_DEVELOPMENT',
  concluido: 'COMPLETED',
};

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

export const serializeProjectStatus = (status: ProjectStatus): ApiProjectStatus => (
  PROJECT_STATUS_TO_API[status]
);
