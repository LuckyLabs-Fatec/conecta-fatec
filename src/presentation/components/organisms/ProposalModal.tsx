'use client';

import { FormEvent, useId, useMemo, useState } from 'react';
import { Calendar, FolderKanban, Mail, MessageSquareText, Phone, Sparkles, User } from 'lucide-react';
import { Proposal, ProposalStatus } from '@/domain/proposals/types';
import {
  canConvertToProject,
  getProposalJourney,
  getReviewActions,
  ReviewAction,
} from '@/domain/proposals/workflow';
import { Button } from '@/presentation/components/atoms/Button';
import { StatusBadge } from '@/presentation/components/atoms/StatusBadge';
import { DialogShell } from '@/presentation/components/molecules/DialogShell';
import { JourneyStepper } from '@/presentation/components/molecules/JourneyStepper';
import { ProposalAttachments } from '@/presentation/components/molecules/ProposalAttachments';
import { useCourseOptions } from '@/presentation/hooks/useAdminCourses';
import { useAuth } from '@/presentation/hooks/useAuth';
import type { CreateProjectInput } from '@/presentation/hooks/useProjectsDashboard';

const PROJECT_TITLE_MAX_LENGTH = 100;
const MESSAGE_MIN_LENGTH = 10;

interface ProposalModalProps {
  proposal: Proposal;
  onClose: () => void;
  /** Mediator review. Omit to render the modal read-only. */
  onUpdateStatus?: (status: ProposalStatus, message: string) => Promise<void> | void;
  /** Opens a project from an approved proposal. */
  onCreateProject?: (input: CreateProjectInput) => Promise<void> | void;
  /** Jumps to the project created from this proposal. */
  onOpenProject?: (projectId: string) => void;
}

type Mode = { kind: 'idle' } | { kind: 'review'; action: ReviewAction } | { kind: 'convert' };

const formatDate = (value: string) => new Date(value).toLocaleDateString('pt-BR');
const todayIso = () => new Date().toISOString().slice(0, 10);

const fieldClass = 'w-full rounded-[20px] border border-[var(--cps-gray-light)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--cps-blue-base)] focus:ring-2 focus:ring-[var(--cps-blue-highlight)]';

const toneButtonClass: Record<ReviewAction['tone'], string> = {
  primary: 'bg-[var(--cps-blue-base)] text-white hover:bg-[var(--cps-blue-title-hover)]',
  neutral: 'bg-white text-[var(--cps-blue-base)] border border-[var(--cps-blue-base)] hover:bg-[var(--cps-gray-hover)]',
  danger: 'bg-white text-[var(--cps-feedback-cancelled)] border border-[var(--cps-feedback-cancelled)] hover:bg-[var(--cps-feedback-cancelled-light)]',
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">{title}</h3>
    {children}
  </section>
);

export const ProposalModal = ({
  proposal,
  onClose,
  onUpdateStatus,
  onCreateProject,
  onOpenProject,
}: ProposalModalProps) => {
  const { hasPermission } = useAuth();
  const canReview = hasPermission('mediador') && Boolean(onUpdateStatus);
  const canConvert = canReview && Boolean(onCreateProject) && canConvertToProject(proposal);

  const [mode, setMode] = useState<Mode>({ kind: 'idle' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [courseId, setCourseId] = useState(proposal.suggestedCourseId ?? '');
  const [projectTitle, setProjectTitle] = useState(proposal.title.slice(0, PROJECT_TITLE_MAX_LENGTH));
  const [deadline, setDeadline] = useState('');

  const messageId = useId();
  const courseFieldId = useId();
  const titleFieldId = useId();
  const deadlineFieldId = useId();

  const { data: courses = [], isLoading: coursesLoading } = useCourseOptions(canReview);
  const suggestedCourse = useMemo(
    () => courses.find((course) => course.id === proposal.suggestedCourseId),
    [courses, proposal.suggestedCourseId],
  );

  const reviewActions = canReview ? getReviewActions(proposal) : [];
  const journey = getProposalJourney(proposal);

  const resetMode = () => {
    setMode({ kind: 'idle' });
    setMessage('');
    setFormError(null);
  };

  const runSafely = async (fn: () => Promise<void> | void) => {
    setSubmitting(true);
    setFormError(null);
    try {
      await fn();
      resetMode();
    } catch {
      // The parent shows a toast with the API message; keep the form open for a retry.
    } finally {
      setSubmitting(false);
    }
  };

  const submitReview = (event: FormEvent) => {
    event.preventDefault();
    if (mode.kind !== 'review' || !onUpdateStatus) return;
    if (message.trim().length < MESSAGE_MIN_LENGTH) {
      setFormError(`Escreva pelo menos ${MESSAGE_MIN_LENGTH} caracteres para o autor entender a decisão.`);
      return;
    }
    void runSafely(() => onUpdateStatus(mode.action.target, message.trim()));
  };

  const submitConversion = (event: FormEvent) => {
    event.preventDefault();
    if (!onCreateProject) return;
    if (!courseId) {
      setFormError('Selecione o curso responsável pelo projeto.');
      return;
    }
    if (!projectTitle.trim()) {
      setFormError('Informe o título do projeto.');
      return;
    }
    void runSafely(() => onCreateProject({
      proposalId: proposal.id,
      courseId,
      title: projectTitle.trim(),
      deadline: deadline || undefined,
    }));
  };

  const footer = (() => {
    if (proposal.project) {
      return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-[var(--cps-blue-base)]">
            <FolderKanban size={18} aria-hidden="true" />
            Esta proposta virou um projeto
            <StatusBadge kind="project" status={proposal.project.status} />
          </p>
          {onOpenProject && hasPermission('estudante') && (
            <Button label="Ver projeto" variant="primary" size="small" onClick={() => onOpenProject(proposal.project!.id)} />
          )}
        </div>
      );
    }

    if (!canReview) return undefined;

    if (mode.kind === 'review') {
      return (
        <form onSubmit={submitReview} className="space-y-3" noValidate>
          <label htmlFor={messageId} className="block text-sm font-semibold text-[var(--cps-blue-base)]">
            {mode.action.messageLabel}
            <span className="ml-1 font-normal text-[var(--cps-gray-text)]">(o autor receberá esta mensagem)</span>
          </label>
          <textarea
            id={messageId}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            placeholder={mode.action.messagePlaceholder}
            aria-invalid={Boolean(formError)}
            className={`${fieldClass} resize-y`}
          />
          {formError && <p role="alert" className="text-xs text-[var(--cps-feedback-cancelled)]">{formError}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button label="Cancelar" variant="secondary" size="small" onClick={resetMode} disabled={submitting} />
            <button
              type="submit"
              disabled={submitting}
              className={`rounded-[30px] px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] disabled:opacity-50 ${toneButtonClass[mode.action.tone]}`}
            >
              {submitting ? 'Enviando...' : mode.action.confirmLabel}
            </button>
          </div>
        </form>
      );
    }

    if (mode.kind === 'convert') {
      return (
        <form onSubmit={submitConversion} className="space-y-4" noValidate>
          <div>
            <p className="text-sm font-semibold text-[var(--cps-blue-base)]">Criar projeto a partir desta proposta</p>
            <p className="text-xs text-[var(--cps-gray-text)]">O autor será avisado. Depois, atribua os estudantes em &quot;Atribuir grupos&quot;.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={titleFieldId} className="mb-1 block text-xs font-semibold text-[var(--cps-gray-text)]">Título do projeto</label>
              <input
                id={titleFieldId}
                value={projectTitle}
                maxLength={PROJECT_TITLE_MAX_LENGTH}
                onChange={(event) => setProjectTitle(event.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={courseFieldId} className="mb-1 block text-xs font-semibold text-[var(--cps-gray-text)]">Curso responsável</label>
              <select
                id={courseFieldId}
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                disabled={coursesLoading}
                className={fieldClass}
              >
                <option value="">{coursesLoading ? 'Carregando cursos...' : 'Selecione um curso'}</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}{course.id === proposal.suggestedCourseId ? ' (sugerido)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={deadlineFieldId} className="mb-1 block text-xs font-semibold text-[var(--cps-gray-text)]">Prazo (opcional)</label>
              <input
                id={deadlineFieldId}
                type="date"
                min={todayIso()}
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className={fieldClass}
              />
            </div>
          </div>
          {formError && <p role="alert" className="text-xs text-[var(--cps-feedback-cancelled)]">{formError}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button label="Cancelar" variant="secondary" size="small" onClick={resetMode} disabled={submitting} />
            <Button label={submitting ? 'Criando...' : 'Criar projeto'} type="submit" variant="primary" size="small" disabled={submitting} />
          </div>
        </form>
      );
    }

    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--cps-gray-text)]">
          {canConvert ? 'Proposta aprovada: próximo passo é abrir o projeto.' : 'Escolha a próxima etapa da proposta.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {reviewActions.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => { setMode({ kind: 'review', action }); setMessage(''); setFormError(null); }}
              className={`rounded-[30px] px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] ${toneButtonClass[canConvert && action.tone === 'primary' ? 'neutral' : action.tone]}`}
            >
              {action.label}
            </button>
          ))}
          {canConvert && (
            <button
              type="button"
              onClick={() => { setMode({ kind: 'convert' }); setFormError(null); }}
              className={`inline-flex items-center gap-1.5 rounded-[30px] px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] ${toneButtonClass.primary}`}
            >
              <FolderKanban size={16} aria-hidden="true" />
              Criar projeto
            </button>
          )}
        </div>
      </div>
    );
  })();

  return (
    <DialogShell
      title={proposal.title}
      eyebrow="Proposta"
      meta={<StatusBadge kind="proposal" status={proposal.status} />}
      onClose={onClose}
      footer={footer}
    >
      <div className="space-y-8">
        <div className="rounded-[24px] border border-[var(--cps-gray-light)] px-4 py-5">
          <JourneyStepper steps={journey} label="Andamento da proposta" />
        </div>

        <div className="grid gap-8 md:grid-cols-[1fr_280px]">
          <div className="space-y-8">
            <Section title="Descrição">
              <p className="whitespace-pre-line leading-relaxed text-[var(--cps-gray-text)]">{proposal.description}</p>
            </Section>

            {proposal.mediatorNotes && (
              <section
                className={`rounded-[24px] border-l-4 p-4 ${proposal.status === 'rejeitado'
                  ? 'border-[var(--cps-feedback-cancelled)] bg-[var(--cps-feedback-cancelled-light)]'
                  : 'border-[var(--cps-blue-base)] bg-[var(--cps-silver-base)]'}`}
              >
                <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-[var(--cps-blue-base)]">
                  <MessageSquareText size={16} aria-hidden="true" />
                  Parecer do mediador
                  {proposal.reviewedAt && (
                    <span className="font-normal text-[var(--cps-gray-text)]">· {formatDate(proposal.reviewedAt)}</span>
                  )}
                </h3>
                <p className="whitespace-pre-line text-sm text-[var(--cps-gray-text)]">{proposal.mediatorNotes}</p>
              </section>
            )}

            <Section title="Anexos">
              <ProposalAttachments proposalId={proposal.id} />
            </Section>
          </div>

          <aside className="space-y-6">
            <Section title="Autor">
              <ul className="space-y-2 rounded-[24px] bg-[var(--cps-silver-base)] p-4 text-sm text-[var(--cps-gray-text)]">
                <li className="flex items-center gap-2 font-semibold text-[var(--cps-blue-base)]">
                  <User size={16} aria-hidden="true" />{proposal.submittedBy.name}
                </li>
                <li className="flex items-center gap-2 break-all">
                  <Mail size={16} className="shrink-0" aria-hidden="true" />{proposal.submittedBy.email}
                </li>
                {proposal.submittedBy.phone && (
                  <li className="flex items-center gap-2"><Phone size={16} aria-hidden="true" />{proposal.submittedBy.phone}</li>
                )}
                <li className="flex items-center gap-2"><Calendar size={16} aria-hidden="true" />Enviada em {formatDate(proposal.submittedAt)}</li>
              </ul>
            </Section>

            {canReview && (suggestedCourse || proposal.classificationReason) && (
              <Section title="Sugestão de curso">
                <div className="rounded-[24px] border border-dashed border-[var(--cps-blue-highlight)] p-4 text-sm">
                  <p className="flex items-center gap-2 font-semibold text-[var(--cps-blue-base)]">
                    <Sparkles size={16} aria-hidden="true" />
                    {suggestedCourse?.name ?? 'Curso sugerido'}
                  </p>
                  {proposal.classificationReason && (
                    <p className="mt-1 text-xs text-[var(--cps-gray-text)]">{proposal.classificationReason}</p>
                  )}
                </div>
              </Section>
            )}
          </aside>
        </div>
      </div>
    </DialogShell>
  );
};
