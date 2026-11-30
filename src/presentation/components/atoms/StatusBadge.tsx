import type { LucideIcon } from 'lucide-react';
import { CheckCircle2, CircleDashed, Clock, Hammer, Search, Sparkles, XCircle } from 'lucide-react';
import type { ProjectStatus } from '@/domain/projects/types';
import type { ProposalStatus } from '@/domain/proposals/types';

export interface StatusMeta {
  label: string;
  /** Short explanation shown in filters and empty states. */
  hint: string;
  className: string;
  icon: LucideIcon;
}

export const PROPOSAL_STATUS_META: Record<ProposalStatus, StatusMeta> = {
  em_analise: {
    label: 'Em análise',
    hint: 'Aguardando avaliação do mediador',
    className: 'bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)] border-[var(--cps-gray-light)]',
    icon: Search,
  },
  pre_aprovado: {
    label: 'Pré-aprovada',
    hint: 'Passou na triagem; falta a decisão final',
    className: 'bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)] border-transparent',
    icon: Sparkles,
  },
  aprovado: {
    label: 'Aprovada',
    hint: 'Pronta para virar projeto',
    className: 'bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)] border-transparent',
    icon: CheckCircle2,
  },
  rejeitado: {
    label: 'Rejeitada',
    hint: 'Não seguirá adiante',
    className: 'bg-[var(--cps-feedback-cancelled-light)] text-[var(--cps-feedback-cancelled)] border-transparent',
    icon: XCircle,
  },
};

export const PROJECT_STATUS_META: Record<ProjectStatus, StatusMeta> = {
  pendente: {
    label: 'Pendente',
    hint: 'Criado, aguardando o início dos trabalhos',
    className: 'bg-[var(--cps-gray-hover)] text-[var(--cps-blue-base)] border-transparent',
    icon: Clock,
  },
  em_desenvolvimento: {
    label: 'Em desenvolvimento',
    hint: 'Estudantes trabalhando no projeto',
    className: 'bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)] border-transparent',
    icon: Hammer,
  },
  concluido: {
    label: 'Concluído',
    hint: 'Encerrado com relatório final',
    className: 'bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)] border-transparent',
    icon: CheckCircle2,
  },
};

const FALLBACK_META: StatusMeta = {
  label: 'Desconhecido',
  hint: '',
  className: 'bg-[var(--cps-silver-base)] text-[var(--cps-gray-text)] border-[var(--cps-gray-light)]',
  icon: CircleDashed,
};

type StatusBadgeProps =
  | { kind: 'proposal'; status: ProposalStatus; size?: 'sm' | 'md' }
  | { kind: 'project'; status: ProjectStatus; size?: 'sm' | 'md' };

export const getStatusMeta = (props: Pick<StatusBadgeProps, 'kind' | 'status'>): StatusMeta => {
  const meta = props.kind === 'proposal'
    ? PROPOSAL_STATUS_META[props.status as ProposalStatus]
    : PROJECT_STATUS_META[props.status as ProjectStatus];
  return meta ?? FALLBACK_META;
};

export const StatusBadge = (props: StatusBadgeProps) => {
  const meta = getStatusMeta(props);
  const Icon = meta.icon;
  const sizeClass = props.size === 'md' ? 'px-3 py-1 text-sm gap-1.5' : 'px-2.5 py-0.5 text-xs gap-1';

  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border font-semibold ${sizeClass} ${meta.className}`}>
      <Icon size={props.size === 'md' ? 14 : 12} aria-hidden="true" />
      {meta.label}
    </span>
  );
};
