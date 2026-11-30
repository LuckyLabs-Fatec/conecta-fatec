/** Limits for proposal attachments; mirror the API rules (conecta-fatec-api proposalFileRules). */
export const PROPOSAL_ATTACHMENT_RULES = {
  maxCount: 5,
  maxSizeBytes: 10 * 1024 * 1024,
  mimeTypes: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
} as const;

/** Value for the `accept` attribute of the file input. */
export const PROPOSAL_ATTACHMENT_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf,.docx';

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
};

/** Returns a user-facing error for a file that cannot be attached, or null when it is valid. */
export const getAttachmentError = (file: File): string | null => {
  if (!(PROPOSAL_ATTACHMENT_RULES.mimeTypes as readonly string[]).includes(file.type)) {
    return `"${file.name}" não é um formato aceito. Envie imagens (JPG, PNG, WEBP), PDF ou DOCX.`;
  }

  if (file.size === 0) {
    return `"${file.name}" está vazio.`;
  }

  if (file.size > PROPOSAL_ATTACHMENT_RULES.maxSizeBytes) {
    return `"${file.name}" tem ${formatFileSize(file.size)}; o limite é 10 MB por arquivo.`;
  }

  return null;
};

/**
 * Adds newly selected files to the current list, skipping invalid files, duplicates
 * and anything beyond the maximum count. Returns the new list and the problems found.
 */
export const mergeAttachments = (current: File[], selected: File[]): { files: File[]; errors: string[] } => {
  const files = [...current];
  const errors: string[] = [];

  for (const file of selected) {
    const error = getAttachmentError(file);

    if (error) {
      errors.push(error);
      continue;
    }

    if (files.some((existing) => existing.name === file.name && existing.size === file.size)) {
      continue;
    }

    if (files.length >= PROPOSAL_ATTACHMENT_RULES.maxCount) {
      errors.push(`Você pode anexar no máximo ${PROPOSAL_ATTACHMENT_RULES.maxCount} arquivos.`);
      break;
    }

    files.push(file);
  }

  return { files, errors };
};
