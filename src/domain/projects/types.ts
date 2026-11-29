import type { ProjectOutcome } from './completion';

export const PROJECT_STATUSES = ['pendente', 'em_desenvolvimento', 'concluido'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectUpdate {
  id: string;
  date: string;
  message: string;
  author: string;
}

export interface ProjectStudent {
  name: string;
  course: string;
  semester: string;
}

export interface ProjectCompletion {
  summary: string;
  technicalDetails: string;
  outcome?: ProjectOutcome;
  publishToCommunity: boolean;
  completedAt?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  student?: ProjectStudent;
  startDate?: string;
  expectedEndDate?: string;
  progress: number;
  images: string[];
  updates: ProjectUpdate[];
  completion?: ProjectCompletion;
  assignedTo?: {
    mediatorId?: string;
    coordinatorId?: string;
    studentIds?: string[];
  };
}
