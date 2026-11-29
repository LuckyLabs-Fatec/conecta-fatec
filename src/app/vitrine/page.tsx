'use client';

import { useState } from 'react';
import { FileText } from 'lucide-react';
import {
  formatFileSize,
  PROJECT_OUTCOME_LABELS,
  ShowcaseProject,
  showcaseFileUrl,
} from '@/domain/projects/completion';
import { Header, Pagination } from '@/presentation/components';
import { useProjectShowcase } from '@/presentation/hooks/useProjectCompletion';

const API_BASE_URL = process.env.NEXT_PUBLIC_CONECTA_FATEC_URL ?? '';
const PAGE_SIZE_OPTIONS = [6, 12, 24];

const formatDate = (value: string) => new Date(value).toLocaleDateString('pt-BR');

const ShowcaseCard = ({ project }: { project: ShowcaseProject }) => {
  const photos = project.files.filter((file) => file.kind === 'PHOTO');
  const report = project.files.find((file) => file.kind === 'REPORT');
  const isSuccess = project.outcome === 'SUCCESS';

  return (
    <article className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] overflow-hidden flex flex-col">
      {photos.length > 0 && (
        <div className={`grid gap-1 ${photos.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {photos.map((photo, index) => (
            // eslint-disable-next-line @next/next/no-img-element -- served by the API, size already limited
            <img
              key={photo.id}
              src={showcaseFileUrl(API_BASE_URL, project.id, photo.id)}
              alt={`Foto ${index + 1} do projeto ${project.title}`}
              loading="lazy"
              className={`w-full object-cover ${photos.length === 3 && index === 0 ? 'col-span-2 h-48' : 'h-40'}`}
            />
          ))}
        </div>
      )}

      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${isSuccess ? 'bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)]' : 'bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)]'}`}>
            {PROJECT_OUTCOME_LABELS[project.outcome]}
          </span>
          <span className="text-xs text-[var(--cps-gray-text)]">
            {project.courseName} · concluído em {formatDate(project.completedAt)}
          </span>
        </div>

        <h2 className="text-xl font-semibold text-[var(--cps-blue-base)]">{project.title}</h2>
        <p className="text-[var(--cps-gray-text)] whitespace-pre-line">{project.completionSummary}</p>

        <details className="text-sm text-[var(--cps-gray-text)]">
          <summary className="cursor-pointer font-medium text-[var(--cps-blue-base)]">
            {isSuccess ? 'Detalhes técnicos' : 'Detalhes técnicos e lições aprendidas'}
          </summary>
          <p className="mt-2 whitespace-pre-line">{project.technicalDetails}</p>
        </details>

        {report && (
          <a
            href={showcaseFileUrl(API_BASE_URL, project.id, report.id)}
            className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-[var(--cps-blue-base)] hover:underline"
            download={report.fileName}
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            Baixar relatório final ({formatFileSize(report.size)})
          </a>
        )}
      </div>
    </article>
  );
};

export default function ShowcasePage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);
  const { data, isLoading, error } = useProjectShowcase(page, pageSize);
  const projects = data?.items ?? [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[var(--cps-silver-base)] py-8">
        <section className="max-w-6xl mx-auto px-4 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[var(--cps-blue-base)]">Vitrine da comunidade</h1>
            <p className="text-[var(--cps-gray-text)] mt-1">
              Projetos concluídos por estudantes da Fatec a partir de ideias da comunidade, publicados com autorização dos autores.
            </p>
          </div>

          {isLoading ? (
            <div className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-6 text-[var(--cps-gray-text)]">
              Carregando projetos...
            </div>
          ) : error ? (
            <div role="alert" className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-6 text-[var(--cps-feedback-cancelled)]">
              Não foi possível carregar a vitrine. Tente novamente mais tarde.
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-6 text-[var(--cps-gray-text)]">
              Ainda não há projetos publicados na vitrine.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {projects.map((project) => <ShowcaseCard key={project.id} project={project} />)}
              </div>
              <Pagination
                page={page}
                totalPages={Math.max(1, data?.totalPages ?? 1)}
                pageSize={pageSize}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setPage}
                onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
              />
            </>
          )}
        </section>
      </main>
    </>
  );
}
