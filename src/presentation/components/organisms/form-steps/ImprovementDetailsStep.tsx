import { Input } from "../../atoms/Input";
import { formatFileSize, PROPOSAL_ATTACHMENT_ACCEPT, PROPOSAL_ATTACHMENT_RULES } from "@/domain/proposals/attachments";

interface ImprovementDetailsStepProps {
    formData: {
        title: string;
        description: string;
        attachments: File[];
    };
    errors: { [key: string]: string };
    onChange: (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onAttachmentUpload: (files: FileList | null) => void;
    onRemoveAttachment: (index: number) => void;
    attachmentErrors?: string[];
}

export const ImprovementDetailsStep = ({ formData, errors, onChange, onAttachmentUpload, onRemoveAttachment, attachmentErrors = [] }: ImprovementDetailsStepProps) => {
    const remaining = PROPOSAL_ATTACHMENT_RULES.maxCount - formData.attachments.length;

    return (
        <div className="space-y-6" role="group" aria-labelledby="improvement-details-heading">
            <h2 id="improvement-details-heading" className="text-xl font-semibold text-[var(--cps-blue-base)] mb-4">
                Detalhes da sua proposta
            </h2>

            <Input
                label="Título da sua proposta"
                id="title"
                placeholder="Ex: Sistema para gestão de centro de adoção de animais"
                required={true}
                value={formData.title}
                onChange={onChange('title')}
                error={errors.title}
                description="Seja claro e específico sobre sua ideia"
            />

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-[var(--cps-gray-text)] mb-2">
                    Descrição detalhada da melhoria *
                </label>
                <textarea
                    id="description"
                    value={formData.description}
                    onChange={onChange('description')}
                    placeholder="Descreva sua proposta: como funcionaria, quem seria beneficiado, que recursos seriam necessários."
                    rows={4}
                    className="w-full px-4 py-3 border border-[var(--cps-gray-light)] rounded-[30px] bg-white focus:ring-2 focus:ring-[var(--cps-blue-highlight)] focus:border-[var(--cps-blue-base)] outline-none transition-colors"
                    required
                    aria-describedby="description-help"
                />
                {errors.description && (
                    <p className="text-sm text-[var(--cps-feedback-cancelled)] mt-1" role="alert" aria-live="polite">
                        {errors.description}
                    </p>
                )}
                <p id="description-help" className="text-sm text-[var(--cps-gray-text)] mt-1">
                    Inclua informações como: Motivos para a melhoria, benefícios esperados, público-alvo, etc.
                </p>
            </div>

            {/* Attachments Upload */}
            <div>
                <label htmlFor="attachments-upload" className="block text-sm font-medium text-[var(--cps-gray-text)] mb-2">
                    Anexos (opcional)
                </label>
                <div className="border-2 border-dashed border-[var(--cps-gray-light)] rounded-[30px] p-6 text-center">
                    <p className="text-sm text-[var(--cps-gray-text)] mb-2">
                        Fotos ou documentos ajudam a entender o problema. Até {PROPOSAL_ATTACHMENT_RULES.maxCount} arquivos de até 10 MB cada (JPG, PNG, WEBP, PDF ou DOCX).
                    </p>
                    <input
                        type="file"
                        multiple
                        accept={PROPOSAL_ATTACHMENT_ACCEPT}
                        disabled={remaining <= 0}
                        onChange={(e) => {
                            onAttachmentUpload(e.target.files);
                            // Allow selecting the same file again after removing it.
                            e.target.value = '';
                        }}
                        className="hidden"
                        id="attachments-upload"
                        aria-describedby="attachments-upload-help"
                    />
                    <label
                        htmlFor="attachments-upload"
                        aria-disabled={remaining <= 0}
                        className={`inline-block px-4 py-2 bg-[var(--cps-red-base)] text-white rounded-[30px] transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--cps-blue-highlight)] focus-within:ring-offset-2 ${remaining <= 0 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-[var(--cps-red-dark-10)]'}`}
                    >
                        {formData.attachments.length > 0 ? 'Adicionar mais arquivos' : 'Selecionar arquivos'}
                    </label>
                    <p id="attachments-upload-help" className="mt-2 text-xs text-[var(--cps-gray-text)]">
                        {remaining > 0
                            ? `Você ainda pode anexar ${remaining} ${remaining === 1 ? 'arquivo' : 'arquivos'}. Eles serão enviados junto com a proposta.`
                            : 'Limite de arquivos atingido. Remova um arquivo para adicionar outro.'}
                    </p>
                </div>

                {attachmentErrors.length > 0 && (
                    <ul role="alert" className="mt-3 space-y-1 text-sm text-[var(--cps-feedback-cancelled)]">
                        {attachmentErrors.map((message) => (
                            <li key={message}>{message}</li>
                        ))}
                    </ul>
                )}

                {formData.attachments.length > 0 && (
                    <ul className="mt-4 space-y-2">
                        {formData.attachments.map((file, idx) => (
                            <li key={`${file.name}-${file.size}`} className="flex items-center justify-between bg-[var(--cps-silver-base)] border border-[var(--cps-gray-light)] rounded-[24px] px-3 py-2 text-sm">
                                <span className="truncate mr-3">
                                    {file.name}
                                    <span className="ml-2 text-xs text-[var(--cps-gray-text)]">({formatFileSize(file.size)})</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onRemoveAttachment(idx)}
                                    className="text-[var(--cps-feedback-cancelled)] hover:text-[var(--cps-feedback-cancelled)]"
                                    aria-label={`Remover anexo ${file.name}`}
                                >
                                    Remover
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};
