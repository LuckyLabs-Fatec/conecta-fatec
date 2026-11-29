/**
 * Project completion rules (Trello épico 2). Mirrors the API validation in
 * conecta-fatec-api so users get feedback before uploading anything.
 */

export const PROJECT_OUTCOMES = ['SUCCESS', 'UNSUCCESSFUL'] as const;
export type ProjectOutcome = (typeof PROJECT_OUTCOMES)[number];

export const PROJECT_OUTCOME_LABELS: Record<ProjectOutcome, string> = {
  SUCCESS: 'Caso de sucesso',
  UNSUCCESSFUL: 'Não concluído com êxito',
};

export const COMPLETION_TEXT_MIN_LENGTH = 30;
export const COMPLETION_TEXT_MAX_LENGTH = 5000;

const MB = 1024 * 1024;

export const COMPLETION_FILE_LIMITS = {
  photos: {
    maxCount: 3,
    maxSizeBytes: 5 * MB,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    accept: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
  },
  report: {
    maxCount: 1,
    maxSizeBytes: 10 * MB,
    mimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    accept: '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
} as const;

export type ProjectFileKind = 'PHOTO' | 'REPORT';

export interface ProjectFileMetadata {
  id: string;
  projectId: string;
  kind: ProjectFileKind;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  description: string;
  completionSummary: string;
  technicalDetails: string;
  outcome: ProjectOutcome;
  completedAt: string;
  courseName: string;
  files: ProjectFileMetadata[];
}

export interface ProjectCompletionInput {
  completionSummary: string;
  technicalDetails: string;
  outcome: ProjectOutcome | '';
  /** null until the user answers the explicit opt-in question. */
  publishToCommunity: boolean | null;
  photos: File[];
  report: File | null;
}

export type ProjectCompletionErrors = Partial<Record<keyof ProjectCompletionInput, string>>;

type FileLike = Pick<File, 'name' | 'size' | 'type'>;

export const formatFileSize = (bytes: number): string => (
  bytes >= MB ? `${(bytes / MB).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
);

const validateText = (value: string, label: string): string | undefined => {
  const length = value.trim().length;

  if (length < COMPLETION_TEXT_MIN_LENGTH) {
    return `${label} deve ter pelo menos ${COMPLETION_TEXT_MIN_LENGTH} caracteres.`;
  }

  if (length > COMPLETION_TEXT_MAX_LENGTH) {
    return `${label} deve ter no máximo ${COMPLETION_TEXT_MAX_LENGTH} caracteres.`;
  }

  return undefined;
};

const validateFiles = (
  files: FileLike[],
  limits: { maxCount: number; maxSizeBytes: number; mimeTypes: readonly string[] },
  label: string,
): string | undefined => {
  if (files.length > limits.maxCount) {
    return `Envie no máximo ${limits.maxCount} ${label}.`;
  }

  const invalidType = files.find((file) => !limits.mimeTypes.includes(file.type));
  if (invalidType) {
    return `Formato não suportado: ${invalidType.name}.`;
  }

  const tooLarge = files.find((file) => file.size > limits.maxSizeBytes);
  if (tooLarge) {
    return `${tooLarge.name} excede o limite de ${formatFileSize(limits.maxSizeBytes)}.`;
  }

  return undefined;
};

export const validateProjectCompletion = (input: ProjectCompletionInput): ProjectCompletionErrors => {
  const errors: ProjectCompletionErrors = {
    completionSummary: validateText(input.completionSummary, 'O resumo da conclusão'),
    technicalDetails: validateText(input.technicalDetails, 'Os detalhes técnicos'),
    outcome: PROJECT_OUTCOMES.includes(input.outcome as ProjectOutcome)
      ? undefined
      : 'Informe o resultado do projeto.',
    publishToCommunity: input.publishToCommunity === null
      ? 'Responda se o projeto pode ser publicado na vitrine.'
      : undefined,
    photos: validateFiles(input.photos, COMPLETION_FILE_LIMITS.photos, 'fotos'),
    report: validateFiles(input.report ? [input.report] : [], COMPLETION_FILE_LIMITS.report, 'relatório'),
  };

  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as ProjectCompletionErrors;
};

export const buildCompletionFormData = (input: ProjectCompletionInput): FormData => {
  const formData = new FormData();

  formData.append('completionSummary', input.completionSummary.trim());
  formData.append('technicalDetails', input.technicalDetails.trim());
  formData.append('outcome', input.outcome);
  formData.append('publishToCommunity', String(input.publishToCommunity === true));
  input.photos.forEach((photo) => formData.append('photos', photo));

  if (input.report) {
    formData.append('report', input.report);
  }

  return formData;
};

/** Absolute URL for a public showcase file (photo or report). */
export const showcaseFileUrl = (baseUrl: string, projectId: string, fileId: string): string => (
  `${baseUrl.replace(/\/$/, '')}/projects/showcase/${encodeURIComponent(projectId)}/files/${encodeURIComponent(fileId)}`
);
