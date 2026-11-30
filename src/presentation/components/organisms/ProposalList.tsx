import { ReactNode } from "react";
import { Proposal } from "@/domain/proposals/types";
import { ProposalCard } from "@/presentation/components/molecules/ProposalCard";
import { DashboardEmptyState, DashboardSkeleton } from "@/presentation/components/molecules/DashboardStates";

interface ProposalListProps {
    proposals: Proposal[];
    loading: boolean;
    error: string | null;
    onViewDetails: (proposal: Proposal) => void;
    /** Highlights approved proposals that still need a project. */
    showNextStep?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    emptyAction?: ReactNode;
}

export const ProposalList = ({
    proposals,
    loading,
    error,
    onViewDetails,
    showNextStep = false,
    emptyTitle = 'Nenhuma proposta encontrada',
    emptyDescription = 'Tente ajustar os filtros ou aguarde novas submissões.',
    emptyAction,
}: ProposalListProps) => {
    if (loading) {
        return <DashboardSkeleton label="Carregando propostas" />;
    }

    if (error) {
        return <DashboardEmptyState tone="error" title="Não foi possível carregar as propostas" description={error} />;
    }

    if (proposals.length === 0) {
        return <DashboardEmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
    }

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {proposals.map(proposal => (
                <ProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    onViewDetails={onViewDetails}
                    showNextStep={showNextStep}
                />
            ))}
        </div>
    );
};
