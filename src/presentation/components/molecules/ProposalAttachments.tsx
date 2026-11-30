'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';
import { formatFileSize } from '@/domain/proposals/attachments';
import http from '@/presentation/lib/http';

type ProposalAttachment = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

interface ProposalAttachmentsProps {
  proposalId: string;
}

/** Lists a proposal's attachments; files are fetched with the auth header and opened as blobs. */
export const ProposalAttachments = ({ proposalId }: ProposalAttachmentsProps) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const { data: files = [], isLoading, error } = useQuery({
    queryKey: ['proposal-files', proposalId],
    queryFn: async () => {
      const response = await http.get<{ files: ProposalAttachment[] }>(`/proposals/${proposalId}/files`);
      return response.data.files;
    },
    staleTime: 1000 * 60,
  });

  const openFile = async (file: ProposalAttachment) => {
    setDownloadingId(file.id);
    setDownloadError(null);

    try {
      const response = await http.get<Blob>(`/proposals/${proposalId}/files/${file.id}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Não foi possível baixar o arquivo.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-[var(--cps-gray-text)]">Carregando anexos...</p>;
  }

  if (error) {
    return <p className="text-sm text-[var(--cps-feedback-cancelled)]">Não foi possível carregar os anexos.</p>;
  }

  if (files.length === 0) {
    return <p className="text-sm text-[var(--cps-gray-text)]">Nenhum arquivo foi anexado a esta proposta.</p>;
  }

  return (
    <div>
      <ul className="space-y-2">
        {files.map((file) => {
          const Icon = file.mimeType.startsWith('image/') ? ImageIcon : FileText;

          return (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-[24px] border border-[var(--cps-gray-light)] bg-[var(--cps-silver-base)] px-4 py-2 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2 text-[var(--cps-gray-text)]">
                <Icon size={16} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{file.fileName}</span>
                <span className="shrink-0 text-xs">({formatFileSize(file.size)})</span>
              </span>
              <button
                type="button"
                onClick={() => openFile(file)}
                disabled={downloadingId === file.id}
                className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--cps-blue-base)] hover:text-[var(--cps-blue-text-hover)] disabled:opacity-50"
                aria-label={`Baixar ${file.fileName}`}
              >
                {downloadingId === file.id
                  ? <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  : <Download size={16} aria-hidden="true" />}
                Baixar
              </button>
            </li>
          );
        })}
      </ul>
      {downloadError && (
        <p role="alert" className="mt-2 text-sm text-[var(--cps-feedback-cancelled)]">{downloadError}</p>
      )}
    </div>
  );
};
