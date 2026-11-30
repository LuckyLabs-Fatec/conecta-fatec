import type { ProjectStatus } from '@/domain/projects/types';

export const PROPOSAL_STATUSES = ['pre_aprovado', 'aprovado', 'rejeitado', 'em_analise'] as const;

export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

/** Active project opened from a proposal. */
export interface ProposalProject {
  id: string;
  status: ProjectStatus;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  status: ProposalStatus;
  submittedBy: {
    id?: string;
    name: string;
    email: string;
    phone?: string;
  };
  submittedAt: string;
  images: string[];
  /** Latest feedback written by a mediator to the author. */
  mediatorNotes?: string;
  reviewedAt?: string;
  coordinatorNotes?: string;
  /** Course suggested by the AI classifier. */
  suggestedCourseId?: string;
  classificationReason?: string;
  project?: ProposalProject;
}
