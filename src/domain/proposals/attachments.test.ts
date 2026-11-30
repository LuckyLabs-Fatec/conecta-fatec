import { describe, expect, it } from 'vitest';
import { formatFileSize, getAttachmentError, mergeAttachments } from './attachments';

const makeFile = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type });

describe('proposal attachments', () => {
  it('accepts images, PDF and DOCX', () => {
    expect(getAttachmentError(makeFile('a.png', 'image/png'))).toBeNull();
    expect(getAttachmentError(makeFile('a.pdf', 'application/pdf'))).toBeNull();
  });

  it('rejects other formats and empty files', () => {
    expect(getAttachmentError(makeFile('a.exe', 'application/x-msdownload'))).toContain('não é um formato aceito');
    expect(getAttachmentError(makeFile('a.pdf', 'application/pdf', 0))).toContain('vazio');
  });

  it('appends new files, skips duplicates and caps at five', () => {
    const first = makeFile('1.pdf', 'application/pdf');
    const { files } = mergeAttachments([first], [first, makeFile('2.pdf', 'application/pdf')]);
    expect(files.map((file) => file.name)).toEqual(['1.pdf', '2.pdf']);

    const many = Array.from({ length: 7 }, (_, index) => makeFile(`${index}.png`, 'image/png'));
    const result = mergeAttachments([], many);
    expect(result.files).toHaveLength(5);
    expect(result.errors).toEqual(['Você pode anexar no máximo 5 arquivos.']);
  });

  it('formats sizes', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1,5 MB');
  });
});
