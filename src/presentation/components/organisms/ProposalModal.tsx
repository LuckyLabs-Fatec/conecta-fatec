/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { useState, useEffect } from 'react';
import { Proposal, ProposalStatus } from "@/domain/proposals/types";
import { useAuth } from "@/presentation/hooks/useAuth";
import Image from "next/image";
import { Button } from "@/presentation/components";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface ProposalModalProps {
    proposal: Proposal;
    onClose: () => void;
    onUpdateStatus?: (status: ProposalStatus, message?: string) => void;
}

const statusConfig: Record<ProposalStatus, { label: string; color: string }> = {
    pre_aprovado: { label: 'Pré-aprovado', color: 'bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)]' },
    aprovado: { label: 'Aprovado', color: 'bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)]' },
    rejeitado: { label: 'Rejeitado', color: 'bg-[var(--cps-feedback-cancelled-light)] text-[var(--cps-feedback-cancelled)]' },
    em_analise: { label: 'Em Análise', color: 'bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)]' },
};

const fallbackStatusConfig = statusConfig.em_analise;

const resolveStatusConfig = (status: string) => {
    return status in statusConfig
        ? statusConfig[status as ProposalStatus]
        : fallbackStatusConfig;
};

const reviewSchema = z.object({
    message: z.string().min(1, "Mensagem é obrigatória"),
});

type ReviewSchema = z.infer<typeof reviewSchema>;

export const ProposalModal = ({ proposal, onClose, onUpdateStatus }: ProposalModalProps) => {
    const { hasPermission } = useAuth();
    const [action, setAction] = useState<'approve' | 'reject' | 'request_info' | null>(null);

    const reviewForm = useForm<ReviewSchema>({
        resolver: zodResolver(reviewSchema),
        defaultValues: { message: '' },
        mode: 'onChange',
    });

    const isCoordinator = hasPermission('coordenador');
    const isMediator = hasPermission('mediador');

    const canReview = isCoordinator || isMediator;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR');
    };

    const currentStatus = resolveStatusConfig(proposal.status);

    useEffect(() => {
        if (action === 'approve' || action === 'reject' || action === 'request_info') {
            reviewForm.reset({ message: '' });
        }
    }, [action, reviewForm]);

    const submitReview = reviewForm.handleSubmit((values) => {
        if (!onUpdateStatus) return;

        if (action === 'approve') {
            onUpdateStatus('aprovado', values.message);
        } else if (action === 'reject') {
            onUpdateStatus('rejeitado', values.message);
        } else if (action === 'request_info') {
            onUpdateStatus('em_analise', values.message);
        }
    });

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
            tabIndex={-1}
        >
            <div
                className="bg-white rounded-[30px] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-[var(--cps-shadow-2)]"
                onClick={(e) => e.stopPropagation()}
                role="document"
            >
                <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                        <h2 className="text-2xl font-bold text-[var(--cps-blue-base)]">{proposal.title}</h2>
                        <button
                            onClick={onClose}
                            className="text-[var(--cps-gray-text)] hover:text-[var(--cps-gray-text)] text-xl font-bold"
                        >
                            ×
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <h3 className="font-semibold text-[var(--cps-blue-base)] mb-2">Descrição</h3>
                            <p className="text-[var(--cps-gray-text)] mb-4">{proposal.description}</p>

                            <h3 className="font-semibold text-[var(--cps-blue-base)] mb-2">Submetida por</h3>
                            <div className="bg-[var(--cps-silver-base)] p-3 rounded-[30px] mb-4">
                                <p className="font-medium">{proposal.submittedBy.name}</p>
                                <p className="text-sm text-[var(--cps-gray-text)]">{proposal.submittedBy.email}</p>
                                {proposal.submittedBy.phone && (
                                    <p className="text-sm text-[var(--cps-gray-text)]">{proposal.submittedBy.phone}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="mb-4">
                                <h4 className="font-medium text-[var(--cps-gray-text)]">Status</h4>
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${currentStatus.color}`}>
                                    {currentStatus.label}
                                </span>
                            </div>

                            <div className="mb-4">
                                <h4 className="font-medium text-[var(--cps-gray-text)] mb-2">Data de Submissão</h4>
                                <p className="text-[var(--cps-gray-text)]">{formatDate(proposal.submittedAt)}</p>
                            </div>

                            {proposal.mediatorNotes && (
                                <div className="mb-4">
                                    <h4 className="font-medium text-[var(--cps-gray-text)] mb-2">Notas do Mediador</h4>
                                    <p className="text-[var(--cps-gray-text)] bg-[var(--cps-silver-base)] p-3 rounded-[30px]">{proposal.mediatorNotes}</p>
                                </div>
                            )}

                            {proposal.coordinatorNotes && (
                                <div className="mb-4">
                                    <h4 className="font-medium text-[var(--cps-gray-text)] mb-2">Notas da Coordenação</h4>
                                    <p className="text-[var(--cps-gray-text)] bg-[var(--cps-feedback-done-light)] p-3 rounded-[30px]">{proposal.coordinatorNotes}</p>
                                </div>
                            )}

                            {proposal.assignedTo && (
                                <div className="mb-4">
                                    <h4 className="font-medium text-[var(--cps-gray-text)] mb-2">Atribuição</h4>
                                    <div className="bg-[var(--cps-gray-hover)] p-3 rounded-[30px]">
                                        <p className="font-medium">{proposal.assignedTo.class}</p>
                                        <p className="text-sm text-[var(--cps-gray-text)]">{proposal.assignedTo.course}</p>
                                        <p className="text-sm text-[var(--cps-gray-text)]">Professor: {proposal.assignedTo.professor}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {proposal.images.length > 0 && (
                        <div className="mb-6">
                            <h3 className="font-semibold text-[var(--cps-blue-base)] mb-3">Imagens</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {proposal.images.map((image, index) => (
                                    <Image
                                        key={index}
                                        src={image}
                                        alt={`Imagem ${index + 1} da proposta`}
                                        className="w-full h-48 object-cover rounded-[30px]"
                                        width={300}
                                        height={192}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Action Section */}
                    {canReview && (
                        <div className="border-t pt-6">
                            <h3 className="font-semibold text-[var(--cps-blue-base)] mb-4">Ações</h3>

                            {!action && (
                                <div className="flex gap-3 flex-wrap">
                                    <Button
                                        label="Aprovar"
                                        onClick={() => setAction('approve')}
                                        variant="primary"
                                        size="medium"
                                    />
                                    <Button
                                        label="Rejeitar"
                                        onClick={() => setAction('reject')}
                                        variant="secondary"
                                        size="medium"
                                    />
                                    <Button
                                        label="Solicitar Informações"
                                        onClick={() => setAction('request_info')}
                                        variant="secondary"
                                        size="medium"
                                    />
                                </div>
                            )}

                            {(action === 'approve' || action === 'reject' || action === 'request_info') && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--cps-gray-text)] mb-2">
                                            {action === 'approve'
                                                ? 'Notas de Aprovação'
                                                : action === 'reject'
                                                    ? 'Motivo da Rejeição'
                                                    : 'Solicitação de Informações'}
                                        </label>
                                        <textarea
                                            {...reviewForm.register('message')}
                                            className="w-full px-3 py-2 border border-[var(--cps-gray-light)] rounded-[30px] focus:ring-2 focus:ring-[var(--cps-blue-highlight)] focus:border-[var(--cps-blue-base)] outline-none"
                                            rows={4}
                                            placeholder={action === 'approve' ? 'Adicione observações sobre a aprovação...' : action === 'reject' ? 'Explique o motivo da rejeição...' : 'Descreva quais informações complementares são necessárias...'}
                                        />
                                        {reviewForm.formState.errors.message && (
                                            <p className="mt-1 text-xs text-[var(--cps-feedback-cancelled)]">{reviewForm.formState.errors.message.message}</p>
                                        )}
                                    </div>
                                    <div className="flex gap-3">
                                        <Button
                                            label={action === 'approve' ? 'Confirmar Aprovação' : action === 'reject' ? 'Confirmar Rejeição' : 'Solicitar Informações'}
                                            onClick={submitReview}
                                            variant="primary"
                                            size="medium"
                                        />
                                        <Button
                                            label="Cancelar"
                                            onClick={() => setAction(null)}
                                            variant="secondary"
                                            size="medium"
                                        />
                                    </div>
                                </div>
                            )}

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
