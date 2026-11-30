import type { ProjectOutcome } from './completion';
import { normalizeProjectStatus } from './status';
import type { Project } from './types';

/** Project as returned by GET /projects. */
export type ApiProject = {
  id: string;
  title: string;
  description: string;
  deadline?: string | null;
  status: string;
  proposalId?: string;
  courseName?: string | null;
  students?: Array<{
    userId: string;
    name?: string | null;
    email: string;
    groupName?: string | null;
  }>;
  completionSummary?: string | null;
  technicalDetails?: string | null;
  outcome?: ProjectOutcome | null;
  publishToCommunity?: boolean;
  completedAt?: string | null;
};

export const mapApiProject = (item: ApiProject): Project => ({
  id: item.id,
  title: item.title,
  description: item.description,
  status: normalizeProjectStatus(item.status),
  proposalId: item.proposalId,
  courseName: item.courseName ?? undefined,
  expectedEndDate: item.deadline ?? undefined,
  members: (item.students ?? []).map((student) => ({
    id: student.userId,
    name: student.name || student.email,
    email: student.email,
    groupName: student.groupName ?? undefined,
  })),
  completion: item.completionSummary
    ? {
      summary: item.completionSummary,
      technicalDetails: item.technicalDetails ?? '',
      outcome: item.outcome ?? undefined,
      publishToCommunity: item.publishToCommunity ?? false,
      completedAt: item.completedAt ?? undefined,
    }
    : undefined,
});

const DAY_MS = 24 * 60 * 60 * 1000;

export type DeadlineState = 'none' | 'ok' | 'soon' | 'overdue';

/** "soon" = due within 14 days. Completed projects never count as late. */
export const getDeadlineState = (
  project: Pick<Project, 'expectedEndDate' | 'status'>,
  now: Date = new Date(),
): DeadlineState => {
  if (!project.expectedEndDate || project.status === 'concluido') return 'none';
  const remaining = new Date(project.expectedEndDate).getTime() - now.getTime();
  if (remaining < 0) return 'overdue';
  if (remaining <= 14 * DAY_MS) return 'soon';
  return 'ok';
};
