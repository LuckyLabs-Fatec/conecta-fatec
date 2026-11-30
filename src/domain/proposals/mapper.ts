import { normalizeProjectStatus } from '@/domain/projects/status';
import { normalizeProposalStatus } from './status';
import type { Proposal } from './types';

/** Proposal as returned by GET /proposals and GET /proposals/mine. */
export type ApiProposal = {
  id: string;
  title: string;
  description: string;
  submissionDate: string;
  status: string;
  optionalContactPhone?: string | null;
  optionalContactEmail?: string | null;
  user?: {
    id?: string;
    email?: string | null;
    name?: string | null;
  };
  mediatorNotes?: string | null;
  reviewedAt?: string | null;
  suggestedCourseId?: string | null;
  classificationReason?: string | null;
  project?: { id: string; status: string } | null;
};

export const mapApiProposal = (item: ApiProposal): Proposal => ({
  id: item.id,
  title: item.title,
  description: item.description,
  status: normalizeProposalStatus(item.status),
  submittedBy: {
    id: item.user?.id,
    name: item.user?.name || item.user?.email || 'Anônimo',
    email: item.user?.email || item.optionalContactEmail || 'N/A',
    phone: item.optionalContactPhone ?? undefined,
  },
  submittedAt: item.submissionDate,
  images: [],
  mediatorNotes: item.mediatorNotes ?? undefined,
  reviewedAt: item.reviewedAt ?? undefined,
  suggestedCourseId: item.suggestedCourseId ?? undefined,
  classificationReason: item.classificationReason ?? undefined,
  project: item.project
    ? { id: item.project.id, status: normalizeProjectStatus(item.project.status) }
    : undefined,
});
