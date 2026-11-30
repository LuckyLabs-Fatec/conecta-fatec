'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CalendarClock, CheckCircle2, GraduationCap, Play, Undo2, Users } from 'lucide-react';
import { PROJECT_OUTCOME_LABELS } from '@/domain/projects/completion';
import { getDeadlineState } from '@/domain/projects/mapper';
import { Project, ProjectMember, ProjectStatus } from '@/domain/projects/types';
import type { JourneyStep } from '@/domain/proposals/workflow';
import { StatusBadge } from '@/presentation/components/atoms/StatusBadge';
import { DialogShell } from '@/presentation/components/molecules/DialogShell';
import { JourneyStepper } from '@/presentation/components/molecules/JourneyStepper';
import { useAuth } from '@/presentation/hooks/useAuth';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
  onUpdateStatus?: (status: ProjectStatus) => Promise<void> | void;
  /** Opens the completion form; projects can only be closed through it. */
  onRequestComplete?: () => void;
}

const formatDate = (value: string) => new Date(value).toLocaleDateString('pt-BR');

const PROJECT_STEPS: { status: ProjectStatus; label: string }[] = [
  { status: 'pendente', label: 'Pendente' },
  { status: 'em_desenvolvimento', label: 'Em desenvolvimento' },
  { status: 'concluido', label: 'Concluído' },
];

const getProjectSteps = (status: ProjectStatus): Pick<JourneyStep, 'label' | 'state'>[] => {
  const currentIndex = PROJECT_STEPS.findIndex((step) => step.status === status);
  return PROJECT_STEPS.map((step, index) => ({
    label: step.label,
    state: index < currentIndex || status === 'concluido' ? 'done' : index === currentIndex ? 'current' : 'upcoming',
  }));
};

const groupMembers = (members: ProjectMember[]) => {
  const groups = new Map<string, ProjectMember[]>();
  members.forEach((member) => {
    const key = member.groupName || 'Sem grupo';
    groups.set(key, [...(groups.get(key) ?? []), member]);
  });
  return Array.from(groups.entries());
};

const actionClass = 'inline-flex items-center gap-1.5 rounded-[30px] px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] disabled:opacity-50';
const primaryClass = `${actionClass} bg-[var(--cps-blue-base)] text-white hover:bg-[var(--cps-blue-title-hover)]`;
const secondaryClass = `${actionClass} border border-[var(--cps-blue-base)] bg-white text-[var(--cps-blue-base)] hover:bg-[var(--cps-gray-hover)]`;

export const ProjectModal = ({ project, onClose, onUpdateStatus, onRequestComplete }: ProjectModalProps) => {
  const { hasPermission } = useAuth();
  const [updating, setUpdating] = useState(false);

  const isMediator = hasPermission('mediador');
  const isCompleted = project.status === 'concluido';
  const canEditStatus = isMediator && !isCompleted && Boolean(onUpdateStatus);
  const canComplete = isMediator && !isCompleted && Boolean(onRequestComplete);
  const deadline = getDeadlineState(project);

  const changeStatus = async (status: ProjectStatus) => {
    if (!onUpdateStatus) return;
    setUpdating(true);
    try {
      await onUpdateStatus(status);
    } finally {
      setUpdating(false);
    }
  };

  const footer = canEditStatus || canComplete ? (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-[var(--cps-gray-text)]">
        {project.status === 'pendente'
          ? project.members.length === 0
            ? 'Atribua estudantes antes de iniciar o desenvolvimento.'
            : 'Equipe definida: o projeto pode começar.'
          : 'Ao terminar, conclua o projeto com o relatório final.'}
      </p>
      <div className="flex flex-wrap gap-2">
        {canEditStatus && project.status === 'pendente' && (
          <button type="button" className={primaryClass} disabled={updating} onClick={() => changeStatus('em_desenvolvimento')}>
            <Play size={16} aria-hidden="true" />
            {updating ? 'Salvando...' : 'Iniciar desenvolvimento'}
          </button>
        )}
        {canEditStatus && project.status === 'em_desenvolvimento' && (
          <button type="button" className={secondaryClass} disabled={updating} onClick={() => changeStatus('pendente')}>
            <Undo2 size={16} aria-hidden="true" />
            Voltar para pendente
          </button>
        )}
        {canComplete && project.status === 'em_desenvolvimento' && (
          <button type="button" className={primaryClass} disabled={updating} onClick={onRequestComplete}>
            <CheckCircle2 size={16} aria-hidden="true" />
            Concluir projeto
          </button>
        )}
      </div>
    </div>
  ) : undefined;

  return (
    <DialogShell
      title={project.title}
      eyebrow="Projeto"
      meta={(
        <>
          <StatusBadge kind="project" status={project.status} />
          {deadline === 'overdue' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cps-feedback-cancelled-light)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cps-feedback-cancelled)]">
              <AlertTriangle size={12} aria-hidden="true" />
              Atrasado
            </span>
          )}
        </>
      )}
      onClose={onClose}
      footer={footer}
    >
      <div className="space-y-8">
        <div className="rounded-[24px] border border-[var(--cps-gray-light)] px-4 py-5">
          <JourneyStepper steps={getProjectSteps(project.status)} label="Andamento do projeto" />
        </div>

        <div className="grid gap-8 md:grid-cols-[1fr_280px]">
          <div className="space-y-8">
            <section>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">Descrição</h3>
              <p className="whitespace-pre-line leading-relaxed text-[var(--cps-gray-text)]">{project.description}</p>
            </section>

            {project.completion && (
              <section className="space-y-4 rounded-[24px] bg-[var(--cps-silver-base)] p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[var(--cps-blue-base)]">Conclusão</h3>
                  {project.completion.outcome && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${project.completion.outcome === 'SUCCESS' ? 'bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)]' : 'bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)]'}`}>
                      {PROJECT_OUTCOME_LABELS[project.completion.outcome]}
                    </span>
                  )}
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[var(--cps-blue-base)]">
                    {project.completion.publishToCommunity ? 'Publicado na vitrine' : 'Não publicado'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">Resumo</h4>
                  <p className="whitespace-pre-line text-sm text-[var(--cps-gray-text)]">{project.completion.summary}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">Detalhes técnicos</h4>
                  <p className="whitespace-pre-line text-sm text-[var(--cps-gray-text)]">{project.completion.technicalDetails}</p>
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">Informações</h3>
              <ul className="space-y-2 rounded-[24px] bg-[var(--cps-silver-base)] p-4 text-sm text-[var(--cps-gray-text)]">
                {project.courseName && (
                  <li className="flex items-center gap-2"><GraduationCap size={16} aria-hidden="true" />{project.courseName}</li>
                )}
                <li className={`flex items-center gap-2 ${deadline === 'overdue' ? 'font-semibold text-[var(--cps-feedback-cancelled)]' : deadline === 'soon' ? 'font-semibold text-[var(--cps-feedback-progress)]' : ''}`}>
                  <CalendarClock size={16} aria-hidden="true" />
                  {project.expectedEndDate ? `Prazo: ${formatDate(project.expectedEndDate)}` : 'Sem prazo definido'}
                </li>
                {project.completion?.completedAt && (
                  <li className="flex items-center gap-2"><CheckCircle2 size={16} aria-hidden="true" />Concluído em {formatDate(project.completion.completedAt)}</li>
                )}
              </ul>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">Equipe</h3>
                {isMediator && !isCompleted && (
                  <Link href="/mediador/atribuicoes" className="text-xs font-semibold text-[var(--cps-blue-base)] hover:underline">
                    Gerenciar
                  </Link>
                )}
              </div>
              {project.members.length === 0 ? (
                <p className="flex items-center gap-2 rounded-[24px] border border-dashed border-[var(--cps-gray-light)] p-4 text-sm text-[var(--cps-gray-text)]">
                  <Users size={16} aria-hidden="true" />
                  Nenhum estudante atribuído
                </p>
              ) : (
                <div className="space-y-3">
                  {groupMembers(project.members).map(([group, members]) => (
                    <div key={group} className="rounded-[24px] bg-[var(--cps-silver-base)] p-4">
                      <p className="mb-2 text-xs font-semibold text-[var(--cps-blue-base)]">{group}</p>
                      <ul className="space-y-1 text-sm text-[var(--cps-gray-text)]">
                        {members.map((member) => (
                          <li key={member.id} className="truncate" title={member.email}>{member.name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </DialogShell>
  );
};
