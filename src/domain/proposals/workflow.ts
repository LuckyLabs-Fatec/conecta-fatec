import type { Proposal, ProposalStatus } from './types';

/**
 * Mirrors the API rules (conecta-fatec-api proposalWorkflow.ts):
 * em análise → pré-aprovada → aprovada → projeto; rejeitada pode ser reaberta.
 * Once a project exists the proposal is frozen.
 */
export const PROPOSAL_STATUS_TRANSITIONS: Record<ProposalStatus, readonly ProposalStatus[]> = {
  em_analise: ['pre_aprovado', 'aprovado', 'rejeitado'],
  pre_aprovado: ['aprovado', 'rejeitado', 'em_analise'],
  aprovado: ['em_analise', 'rejeitado'],
  rejeitado: ['em_analise'],
};

export type ReviewActionId = 'pre_approve' | 'approve' | 'reject' | 'request_info' | 'reopen';

export interface ReviewAction {
  id: ReviewActionId;
  label: string;
  /** Status the proposal moves to. */
  target: ProposalStatus;
  tone: 'primary' | 'neutral' | 'danger';
  messageLabel: string;
  messagePlaceholder: string;
  confirmLabel: string;
}

const REVIEW_ACTIONS: Record<ReviewActionId, ReviewAction> = {
  approve: {
    id: 'approve',
    label: 'Aprovar',
    target: 'aprovado',
    tone: 'primary',
    messageLabel: 'Mensagem para o autor',
    messagePlaceholder: 'Conte ao autor por que a proposta foi aprovada e quais são os próximos passos...',
    confirmLabel: 'Confirmar aprovação',
  },
  pre_approve: {
    id: 'pre_approve',
    label: 'Pré-aprovar',
    target: 'pre_aprovado',
    tone: 'neutral',
    messageLabel: 'Mensagem para o autor',
    messagePlaceholder: 'Explique o que ainda será avaliado antes da aprovação final...',
    confirmLabel: 'Confirmar pré-aprovação',
  },
  request_info: {
    id: 'request_info',
    label: 'Pedir informações',
    target: 'em_analise',
    tone: 'neutral',
    messageLabel: 'O que falta?',
    messagePlaceholder: 'Descreva quais informações complementares são necessárias...',
    confirmLabel: 'Enviar pedido',
  },
  reopen: {
    id: 'reopen',
    label: 'Reabrir análise',
    target: 'em_analise',
    tone: 'neutral',
    messageLabel: 'Motivo da reabertura',
    messagePlaceholder: 'Explique ao autor por que a proposta voltou para análise...',
    confirmLabel: 'Reabrir',
  },
  reject: {
    id: 'reject',
    label: 'Rejeitar',
    target: 'rejeitado',
    tone: 'danger',
    messageLabel: 'Motivo da rejeição',
    messagePlaceholder: 'Explique de forma clara e respeitosa o motivo da rejeição...',
    confirmLabel: 'Confirmar rejeição',
  },
};

const ACTIONS_BY_STATUS: Record<ProposalStatus, readonly ReviewActionId[]> = {
  em_analise: ['approve', 'pre_approve', 'request_info', 'reject'],
  pre_aprovado: ['approve', 'request_info', 'reject'],
  aprovado: ['reopen', 'reject'],
  rejeitado: ['reopen'],
};

/** Review actions a mediator can take on the proposal right now. */
export const getReviewActions = (proposal: Pick<Proposal, 'status' | 'project'>): ReviewAction[] => {
  if (proposal.project) return [];
  return ACTIONS_BY_STATUS[proposal.status].map((id) => REVIEW_ACTIONS[id]);
};

export const canConvertToProject = (proposal: Pick<Proposal, 'status' | 'project'>): boolean => (
  proposal.status === 'aprovado' && !proposal.project
);

export type JourneyStepState = 'done' | 'current' | 'upcoming' | 'failed';

export interface JourneyStep {
  id: 'submitted' | 'review' | 'decision' | 'project';
  label: string;
  state: JourneyStepState;
}

/** Four-step journey shown to everyone: Enviada → Em análise → Decisão → Projeto. */
export const getProposalJourney = (proposal: Pick<Proposal, 'status' | 'project'>): JourneyStep[] => {
  const { status, project } = proposal;
  const decided = status === 'aprovado' || status === 'rejeitado';

  const reviewLabel = status === 'pre_aprovado' ? 'Pré-aprovada' : 'Em análise';
  const decisionLabel = status === 'rejeitado' ? 'Rejeitada' : 'Aprovada';

  return [
    { id: 'submitted', label: 'Enviada', state: 'done' },
    { id: 'review', label: reviewLabel, state: decided || project ? 'done' : 'current' },
    {
      id: 'decision',
      label: decisionLabel,
      state: status === 'rejeitado' ? 'failed' : decided || project ? 'done' : 'upcoming',
    },
    {
      id: 'project',
      label: project?.status === 'concluido' ? 'Projeto concluído' : 'Projeto',
      state: project
        ? project.status === 'concluido' ? 'done' : 'current'
        : 'upcoming',
    },
  ];
};
