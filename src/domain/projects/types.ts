import type { ProjectOutcome } from './completion';

export const PROJECT_STATUSES = ['pendente', 'em_desenvolvimento', 'concluido'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectMember {
  id: string;
  name: string;
  email: string;
  groupName?: string;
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
  /** Proposal the project was opened from. */
  proposalId?: string;
  courseName?: string;
  expectedEndDate?: string;
  /** Students currently assigned to the project. */
  members: ProjectMember[];
  completion?: ProjectCompletion;
}
