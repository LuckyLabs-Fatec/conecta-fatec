import { describe, expect, it } from 'vitest';
import {
  buildCompletionFormData,
  COMPLETION_FILE_LIMITS,
  formatFileSize,
  ProjectCompletionInput,
  showcaseFileUrl,
  validateProjectCompletion,
} from './completion';

const TEXT = 'Texto descritivo com tamanho suficiente para validar.';

const makeFile = (name: string, type: string, size = 1024): File => {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

const validInput = (overrides: Partial<ProjectCompletionInput> = {}): ProjectCompletionInput => ({
  completionSummary: TEXT,
  technicalDetails: TEXT,
  outcome: 'SUCCESS',
  publishToCommunity: false,
  photos: [],
  report: null,
  ...overrides,
});

describe('validateProjectCompletion', () => {
  it('accepts a complete submission', () => {
    expect(validateProjectCompletion(validInput({
      photos: [makeFile('a.png', 'image/png'), makeFile('b.jpg', 'image/jpeg'), makeFile('c.webp', 'image/webp')],
      report: makeFile('r.pdf', 'application/pdf'),
    }))).toEqual({});
  });

  it('requires the mandatory texts, outcome and explicit publication answer', () => {
    const errors = validateProjectCompletion(validInput({
      completionSummary: '  curto  ',
      technicalDetails: '',
      outcome: '',
      publishToCommunity: null,
    }));

    expect(Object.keys(errors).sort()).toEqual(['completionSummary', 'outcome', 'publishToCommunity', 'technicalDetails']);
  });

  it('rejects texts above the maximum length', () => {
    expect(validateProjectCompletion(validInput({ technicalDetails: 'a'.repeat(5001) })).technicalDetails)
      .toContain('no máximo 5000');
  });

  it('limits photos to 3, allowed formats and 5 MB', () => {
    const png = () => makeFile('a.png', 'image/png');

    expect(validateProjectCompletion(validInput({ photos: [png(), png(), png(), png()] })).photos).toContain('no máximo 3');
    expect(validateProjectCompletion(validInput({ photos: [makeFile('a.gif', 'image/gif')] })).photos).toContain('a.gif');
    expect(validateProjectCompletion(validInput({
      photos: [makeFile('big.png', 'image/png', COMPLETION_FILE_LIMITS.photos.maxSizeBytes + 1)],
    })).photos).toContain('5,0 MB');
  });

  it('only accepts PDF or DOCX reports up to 10 MB', () => {
    expect(validateProjectCompletion(validInput({ report: makeFile('r.txt', 'text/plain') })).report).toContain('r.txt');
    expect(validateProjectCompletion(validInput({
      report: makeFile('r.pdf', 'application/pdf', COMPLETION_FILE_LIMITS.report.maxSizeBytes + 1),
    })).report).toContain('10,0 MB');
  });
});

describe('buildCompletionFormData', () => {
  it('serializes texts trimmed, the opt-in flag and files', () => {
    const photo = makeFile('a.png', 'image/png');
    const report = makeFile('r.pdf', 'application/pdf');

    const formData = buildCompletionFormData(validInput({
      completionSummary: `  ${TEXT}  `,
      publishToCommunity: true,
      photos: [photo],
      report,
    }));

    expect(formData.get('completionSummary')).toBe(TEXT);
    expect(formData.get('outcome')).toBe('SUCCESS');
    expect(formData.get('publishToCommunity')).toBe('true');
    expect(formData.getAll('photos')).toHaveLength(1);
    expect(formData.get('report')).toBeInstanceOf(File);
  });

  it('omits the report when none is selected', () => {
    expect(buildCompletionFormData(validInput()).has('report')).toBe(false);
  });
});

describe('helpers', () => {
  it('formats file sizes', () => {
    expect(formatFileSize(512)).toBe('1 KB');
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2,5 MB');
  });

  it('builds public showcase file URLs', () => {
    expect(showcaseFileUrl('https://api.test/', 'p 1', 'f1')).toBe('https://api.test/projects/showcase/p%201/files/f1');
  });
});
