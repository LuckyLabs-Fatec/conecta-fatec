'use client';

import { ChangeEvent, FormEvent, useEffect, useId, useMemo, useState } from 'react';
import {
  COMPLETION_FILE_LIMITS,
  COMPLETION_TEXT_MAX_LENGTH,
  COMPLETION_TEXT_MIN_LENGTH,
  formatFileSize,
  PROJECT_OUTCOME_LABELS,
  PROJECT_OUTCOMES,
  ProjectCompletionErrors,
  ProjectCompletionInput,
  validateProjectCompletion,
} from '@/domain/projects/completion';
import { Button } from '@/presentation/components/atoms/Button';
import { useToast } from '@/presentation/components/atoms/Toast';
import { useCompleteProject } from '@/presentation/hooks/useProjectCompletion';

interface CompleteProjectModalProps {
  projectId: string;
  projectTitle: string;
  onClose: () => void;
  onCompleted?: () => void;
}

const INITIAL_INPUT: ProjectCompletionInput = {
  completionSummary: '',
  technicalDetails: '',
  outcome: '',
  publishToCommunity: null,
  photos: [],
  report: null,
};

const fieldClass = (hasError: boolean) => (
  `w-full p-3 border rounded-[24px] focus:ring-2 focus:ring-[var(--cps-blue-base)] focus:border-[var(--cps-blue-base)] outline-none ${hasError ? 'border-[var(--cps-feedback-cancelled)]' : 'border-[var(--cps-gray-light)]'}`
);

const ErrorText = ({ id, message }: { id: string; message?: string }) => (
  message ? <p id={id} className="mt-1 text-sm text-[var(--cps-feedback-cancelled)]">{message}</p> : null
);

export const CompleteProjectModal = ({ projectId, projectTitle, onClose, onCompleted }: CompleteProjectModalProps) => {
  const ids = useId();
  const { show } = useToast();
  const completeProject = useCompleteProject();
  const [input, setInput] = useState<ProjectCompletionInput>(INITIAL_INPUT);
  const [errors, setErrors] = useState<ProjectCompletionErrors>({});

  const photoPreviews = useMemo(
    () => input.photos.map((photo) => ({ file: photo, url: URL.createObjectURL(photo) })),
    [input.photos],
  );

  useEffect(() => () => photoPreviews.forEach((preview) => URL.revokeObjectURL(preview.url)), [photoPreviews]);

  const update = <K extends keyof ProjectCompletionInput>(field: K, value: ProjectCompletionInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handlePhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    const photos = [...input.photos, ...selected];
    event.target.value = '';
    update('photos', photos);
    setErrors((current) => ({ ...current, photos: validateProjectCompletion({ ...input, photos }).photos }));
  };

  const handleReport = (event: ChangeEvent<HTMLInputElement>) => {
    const report = event.target.files?.[0] ?? null;
    event.target.value = '';
    update('report', report);
    setErrors((current) => ({ ...current, report: validateProjectCompletion({ ...input, report }).report }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateProjectCompletion(input);
    setErrors(validation);

    if (Object.keys(validation).length > 0) return;

    try {
      await completeProject.mutateAsync({ projectId, input });
      show({ kind: 'success', message: 'Projeto concluído com sucesso!' });
      onCompleted?.();
      onClose();
    } catch (error) {
      show({ kind: 'error', message: error instanceof Error ? error.message : 'Erro ao concluir o projeto' });
    }
  };

  const isSubmitting = completeProject.isPending;
  const describedBy = (field: keyof ProjectCompletionInput) => (errors[field] ? `${ids}-${field}-error` : undefined);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]"
      onClick={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose(); }}
      onKeyDown={(event) => { if (event.key === 'Escape' && !isSubmitting) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${ids}-title`}
      tabIndex={-1}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-[30px] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-[var(--cps-shadow-2)] p-6 space-y-5"
      >
        <div className="flex justify-between items-start gap-4">
          <div>
            <h2 id={`${ids}-title`} className="text-2xl font-bold text-[var(--cps-blue-base)]">Concluir projeto</h2>
            <p className="text-[var(--cps-gray-text)] mt-1">{projectTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-[var(--cps-gray-text)] text-xl font-bold"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <div>
          <label htmlFor={`${ids}-summary`} className="block font-semibold text-[var(--cps-blue-base)] mb-1">
            Resumo da conclusão *
          </label>
          <p className="text-sm text-[var(--cps-gray-text)] mb-2">O que foi entregue e qual o impacto para quem propôs a ideia.</p>
          <textarea
            id={`${ids}-summary`}
            rows={4}
            maxLength={COMPLETION_TEXT_MAX_LENGTH}
            value={input.completionSummary}
            onChange={(event) => update('completionSummary', event.target.value)}
            aria-invalid={Boolean(errors.completionSummary)}
            aria-describedby={describedBy('completionSummary')}
            className={fieldClass(Boolean(errors.completionSummary))}
          />
          <p className="text-xs text-[var(--cps-gray-text)] text-right">
            {input.completionSummary.trim().length}/{COMPLETION_TEXT_MAX_LENGTH} (mínimo {COMPLETION_TEXT_MIN_LENGTH})
          </p>
          <ErrorText id={`${ids}-completionSummary-error`} message={errors.completionSummary} />
        </div>

        <div>
          <label htmlFor={`${ids}-details`} className="block font-semibold text-[var(--cps-blue-base)] mb-1">
            Detalhes técnicos da execução *
          </label>
          <p className="text-sm text-[var(--cps-gray-text)] mb-2">Tecnologias, metodologia, desafios e como foram resolvidos.</p>
          <textarea
            id={`${ids}-details`}
            rows={5}
            maxLength={COMPLETION_TEXT_MAX_LENGTH}
            value={input.technicalDetails}
            onChange={(event) => update('technicalDetails', event.target.value)}
            aria-invalid={Boolean(errors.technicalDetails)}
            aria-describedby={describedBy('technicalDetails')}
            className={fieldClass(Boolean(errors.technicalDetails))}
          />
          <p className="text-xs text-[var(--cps-gray-text)] text-right">
            {input.technicalDetails.trim().length}/{COMPLETION_TEXT_MAX_LENGTH} (mínimo {COMPLETION_TEXT_MIN_LENGTH})
          </p>
          <ErrorText id={`${ids}-technicalDetails-error`} message={errors.technicalDetails} />
        </div>

        <fieldset aria-describedby={describedBy('outcome')}>
          <legend className="font-semibold text-[var(--cps-blue-base)] mb-2">O projeto atingiu os objetivos? *</legend>
          <div className="flex flex-col sm:flex-row gap-3">
            {PROJECT_OUTCOMES.map((outcome) => (
              <label key={outcome} className="flex items-center gap-2 border border-[var(--cps-gray-light)] rounded-[24px] px-4 py-2 cursor-pointer">
                <input
                  type="radio"
                  name={`${ids}-outcome`}
                  value={outcome}
                  checked={input.outcome === outcome}
                  onChange={() => update('outcome', outcome)}
                />
                <span>{PROJECT_OUTCOME_LABELS[outcome]}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-[var(--cps-gray-text)] mt-1">
            Projetos não concluídos com êxito também geram aprendizado: descreva as lições aprendidas nos detalhes técnicos.
          </p>
          <ErrorText id={`${ids}-outcome-error`} message={errors.outcome} />
        </fieldset>

        <div>
          <label htmlFor={`${ids}-photos`} className="block font-semibold text-[var(--cps-blue-base)] mb-1">
            Fotos do projeto (opcional)
          </label>
          <p className="text-sm text-[var(--cps-gray-text)] mb-2">
            Até {COMPLETION_FILE_LIMITS.photos.maxCount} imagens JPG, PNG ou WEBP de até {formatFileSize(COMPLETION_FILE_LIMITS.photos.maxSizeBytes)} cada.
          </p>
          <input
            id={`${ids}-photos`}
            type="file"
            multiple
            accept={COMPLETION_FILE_LIMITS.photos.accept}
            onChange={handlePhotos}
            disabled={input.photos.length >= COMPLETION_FILE_LIMITS.photos.maxCount}
            aria-describedby={describedBy('photos')}
            className="block w-full text-sm"
          />
          {photoPreviews.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 mt-3">
              {photoPreviews.map((preview, index) => (
                <li key={preview.url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img src={preview.url} alt={`Prévia da foto ${index + 1}`} className="w-full h-28 object-cover rounded-[20px]" />
                  <p className="text-xs text-[var(--cps-gray-text)] truncate mt-1">
                    {preview.file.name} · {formatFileSize(preview.file.size)}
                  </p>
                  <button
                    type="button"
                    onClick={() => update('photos', input.photos.filter((_, photoIndex) => photoIndex !== index))}
                    className="absolute top-1 right-1 bg-white/90 rounded-full w-7 h-7 text-sm font-bold text-[var(--cps-red-base)]"
                    aria-label={`Remover ${preview.file.name}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ErrorText id={`${ids}-photos-error`} message={errors.photos} />
        </div>

        <div>
          <label htmlFor={`${ids}-report`} className="block font-semibold text-[var(--cps-blue-base)] mb-1">
            Relatório final (opcional)
          </label>
          <p className="text-sm text-[var(--cps-gray-text)] mb-2">
            1 arquivo PDF ou DOCX de até {formatFileSize(COMPLETION_FILE_LIMITS.report.maxSizeBytes)}.
          </p>
          {input.report ? (
            <div className="flex items-center justify-between gap-3 border border-[var(--cps-gray-light)] rounded-[24px] px-4 py-2">
              <span className="text-sm truncate">{input.report.name} · {formatFileSize(input.report.size)}</span>
              <button
                type="button"
                onClick={() => update('report', null)}
                className="text-sm font-medium text-[var(--cps-red-base)]"
              >
                Remover
              </button>
            </div>
          ) : (
            <input
              id={`${ids}-report`}
              type="file"
              accept={COMPLETION_FILE_LIMITS.report.accept}
              onChange={handleReport}
              aria-describedby={describedBy('report')}
              className="block w-full text-sm"
            />
          )}
          <ErrorText id={`${ids}-report-error`} message={errors.report} />
        </div>

        <fieldset
          aria-describedby={describedBy('publishToCommunity')}
          className="bg-[var(--cps-silver-base)] rounded-[30px] p-4"
        >
          <legend className="sr-only">Publicar para a comunidade</legend>
          <p className="font-semibold text-[var(--cps-blue-base)]">Publicar para a comunidade? *</p>
          <p className="text-sm text-[var(--cps-gray-text)] mt-1 mb-3">
            Os autores autorizam a exibição pública deste projeto (resumo, detalhes, fotos e relatório) na vitrine do Fatec Conecta, para divulgação e inspiração?
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex items-center gap-2 bg-white border border-[var(--cps-gray-light)] rounded-[24px] px-4 py-2 cursor-pointer">
              <input
                type="radio"
                name={`${ids}-publish`}
                checked={input.publishToCommunity === true}
                onChange={() => update('publishToCommunity', true)}
              />
              <span>Sim, pode publicar</span>
            </label>
            <label className="flex items-center gap-2 bg-white border border-[var(--cps-gray-light)] rounded-[24px] px-4 py-2 cursor-pointer">
              <input
                type="radio"
                name={`${ids}-publish`}
                checked={input.publishToCommunity === false}
                onChange={() => update('publishToCommunity', false)}
              />
              <span>Não, manter privado</span>
            </label>
          </div>
          <ErrorText id={`${ids}-publishToCommunity-error`} message={errors.publishToCommunity} />
        </fieldset>

        <p className="text-sm text-[var(--cps-gray-text)]">
          Depois de concluído, o projeto não pode ser reaberto por esta tela.
        </p>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
          <Button label="Cancelar" variant="secondary" size="medium" onClick={onClose} disabled={isSubmitting} />
          <Button
            label={isSubmitting ? 'Enviando...' : 'Concluir projeto'}
            variant="primary"
            size="medium"
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
};
