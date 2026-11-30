import { ArrowRight, Calendar, FolderKanban, MessageSquareText, User } from 'lucide-react';
import { Proposal } from '@/domain/proposals/types';
import { canConvertToProject } from '@/domain/proposals/workflow';
import { StatusBadge } from '@/presentation/components/atoms/StatusBadge';

interface ProposalCardProps {
    proposal: Proposal;
    onViewDetails: (proposal: Proposal) => void;
    /** Highlights approved proposals waiting for a project (mediator view). */
    showNextStep?: boolean;
}

const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR');

export const ProposalCard = ({ proposal, onViewDetails, showNextStep = false }: ProposalCardProps) => {
    const awaitingProject = showNextStep && canConvertToProject(proposal);

    return (
        <article className="group flex h-full flex-col rounded-[30px] border border-[var(--cps-gray-light)] bg-white p-6 shadow-[var(--cps-shadow-1)] transition hover:-translate-y-0.5 hover:border-[var(--cps-blue-base)]/40 hover:shadow-[var(--cps-shadow-2)]">
            <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge kind="proposal" status={proposal.status} />
                {proposal.project && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cps-blue-base)] px-2.5 py-0.5 text-xs font-semibold text-white">
                        <FolderKanban size={12} aria-hidden="true" />
                        Virou projeto
                    </span>
                )}
            </div>

            <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-snug text-[var(--cps-blue-base)]">
                {proposal.title}
            </h3>
            <p className="mb-4 line-clamp-3 text-sm text-[var(--cps-gray-text)]">{proposal.description}</p>

            {proposal.mediatorNotes && (
                <p className="mb-4 flex items-start gap-2 rounded-[20px] bg-[var(--cps-silver-base)] px-3 py-2 text-xs text-[var(--cps-gray-text)]">
                    <MessageSquareText size={14} className="mt-0.5 shrink-0 text-[var(--cps-blue-base)]" aria-hidden="true" />
                    <span className="line-clamp-2"><strong className="font-semibold text-[var(--cps-blue-base)]">Parecer:</strong> {proposal.mediatorNotes}</span>
                </p>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--cps-gray-text)]">
                <span className="inline-flex items-center gap-1.5">
                    <User size={14} aria-hidden="true" />
                    {proposal.submittedBy.name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} aria-hidden="true" />
                    {formatDate(proposal.submittedAt)}
                </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--cps-gray-light)] pt-4">
                {awaitingProject ? (
                    <span className="text-xs font-semibold text-[var(--cps-feedback-done)]">Pronta para virar projeto</span>
                ) : <span />}
                <button
                    type="button"
                    onClick={() => onViewDetails(proposal)}
                    aria-label={`Ver detalhes da proposta ${proposal.title}`}
                    className="inline-flex items-center gap-1.5 rounded-[30px] px-3 py-1.5 text-sm font-semibold text-[var(--cps-blue-base)] transition-colors hover:bg-[var(--cps-gray-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)]"
                >
                    Ver detalhes
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
            </div>
        </article>
    );
};
