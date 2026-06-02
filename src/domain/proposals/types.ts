export const PROPOSAL_STATUSES = ['pre_aprovado', 'aprovado', 'rejeitado', 'em_analise'] as const;

export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export interface Proposal {
  id: string;
  title: string;
  description: string;
  status: ProposalStatus;
  submittedBy: {
    name: string;
    email: string;
    phone?: string;
  };
  submittedAt: string;
  images: string[];
  mediatorNotes?: string;
  coordinatorNotes?: string;
  assignedTo?: {
    class: string;
    semester: string;
    course: string;
    professor: string;
  };
}
