import { describe, expect, it } from 'vitest';
import { normalizeProjectStatus, serializeProjectStatus } from './status';

describe('normalizeProjectStatus', () => {
  it.each([
    ['ACTIVE', 'em_desenvolvimento'],
    ['COMPLETED', 'concluido'],
  ])('maps canonical status %s to %s', (status, expected) => {
    expect(normalizeProjectStatus(status)).toBe(expected);
  });

  it.each([
    ['IN_DEVELOPMENT', 'em_desenvolvimento'],
    ['EM_DESENVOLVIMENTO', 'em_desenvolvimento'],
    ['CLOSED', 'concluido'],
    ['CONCLUIDO', 'concluido'],
  ])('maps legacy status %s to %s', (status, expected) => {
    expect(normalizeProjectStatus(status)).toBe(expected);
  });

  it.each(['PENDING', 'SUSPENDED', ''])('falls back to pendente for %j', (status) => {
    expect(normalizeProjectStatus(status)).toBe('pendente');
  });

  it('normalizes spaces and lowercase before mapping', () => {
    expect(normalizeProjectStatus('  in_development  ')).toBe('em_desenvolvimento');
  });
});

describe('serializeProjectStatus', () => {
  it.each([
    ['pendente', 'PENDING'],
    ['em_desenvolvimento', 'IN_DEVELOPMENT'],
    ['concluido', 'COMPLETED'],
  ] as const)('maps UI status %s to API status %s', (status, expected) => {
    expect(serializeProjectStatus(status)).toBe(expected);
  });
});
