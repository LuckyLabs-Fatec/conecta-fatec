import { AlertTriangle, ArrowRight, CalendarClock, GraduationCap, Users } from 'lucide-react';
import { getDeadlineState } from '@/domain/projects/mapper';
import { Project } from '@/domain/projects/types';
import { StatusBadge } from '@/presentation/components/atoms/StatusBadge';

interface ProjectCardProps {
  project: Project;
  onViewDetails: (project: Project) => void;
}

const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR');

const deadlineClass = {
  none: 'text-[var(--cps-gray-text)]',
  ok: 'text-[var(--cps-gray-text)]',
  soon: 'text-[var(--cps-feedback-progress)] font-semibold',
  overdue: 'text-[var(--cps-feedback-cancelled)] font-semibold',
} as const;

export const ProjectCard = ({ project, onViewDetails }: ProjectCardProps) => {
  const deadline = getDeadlineState(project);
  const groups = Array.from(new Set(project.members.map((member) => member.groupName).filter(Boolean)));

  return (
    <article className="group flex h-full flex-col rounded-[30px] border border-[var(--cps-gray-light)] bg-white p-6 shadow-[var(--cps-shadow-1)] transition hover:-translate-y-0.5 hover:border-[var(--cps-blue-base)]/40 hover:shadow-[var(--cps-shadow-2)]">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusBadge kind="project" status={project.status} />
        {deadline === 'overdue' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cps-feedback-cancelled-light)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cps-feedback-cancelled)]">
            <AlertTriangle size={12} aria-hidden="true" />
            Atrasado
          </span>
        )}
      </div>

      <h3 className="mb-2 line-clamp-2 text-lg font-semibold leading-snug text-[var(--cps-blue-base)]">{project.title}</h3>
      <p className="mb-4 line-clamp-3 text-sm text-[var(--cps-gray-text)]">{project.description}</p>

      <dl className="mt-auto space-y-1.5 text-xs text-[var(--cps-gray-text)]">
        {project.courseName && (
          <div className="flex items-center gap-1.5">
            <GraduationCap size={14} aria-hidden="true" />
            <dt className="sr-only">Curso</dt>
            <dd>{project.courseName}</dd>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Users size={14} aria-hidden="true" />
          <dt className="sr-only">Equipe</dt>
          <dd>
            {project.members.length === 0
              ? 'Sem estudantes atribuídos'
              : `${project.members.length} estudante${project.members.length > 1 ? 's' : ''}${groups.length ? ` · ${groups.join(', ')}` : ''}`}
          </dd>
        </div>
        {project.expectedEndDate && project.status !== 'concluido' && (
          <div className={`flex items-center gap-1.5 ${deadlineClass[deadline]}`}>
            <CalendarClock size={14} aria-hidden="true" />
            <dt className="sr-only">Prazo</dt>
            <dd>Prazo: {formatDate(project.expectedEndDate)}</dd>
          </div>
        )}
        {project.completion?.completedAt && (
          <div className="flex items-center gap-1.5">
            <CalendarClock size={14} aria-hidden="true" />
            <dt className="sr-only">Concluído em</dt>
            <dd>Concluído em {formatDate(project.completion.completedAt)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 flex justify-end border-t border-[var(--cps-gray-light)] pt-4">
        <button
          type="button"
          onClick={() => onViewDetails(project)}
          aria-label={`Ver detalhes do projeto ${project.title}`}
          className="inline-flex items-center gap-1.5 rounded-[30px] px-3 py-1.5 text-sm font-semibold text-[var(--cps-blue-base)] transition-colors hover:bg-[var(--cps-gray-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)]"
        >
          Ver detalhes
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
