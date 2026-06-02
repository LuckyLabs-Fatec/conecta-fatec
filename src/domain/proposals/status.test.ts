import { describe, expect, it } from 'vitest';
import { normalizeProposalStatus } from './status';

describe('normalizeProposalStatus', () => {
  it.each([
    ['PRE_APPROVED', 'pre_aprovado'],
    ['APPROVED', 'aprovado'],
    ['REJECTED', 'rejeitado'],
  ])('maps canonical status %s to %s', (status, expected) => {
    expect(normalizeProposalStatus(status)).toBe(expected);
  });

  it.each([
    ['PRE_APROVADO', 'pre_aprovado'],
    ['PENDING', 'em_analise'],
    ['pendente', 'em_analise'],
    ['aguardando_info', 'em_analise'],
    ['IN_REVIEW', 'em_analise'],
    ['ANALYSIS', 'em_analise'],
    ['em_analise', 'em_analise'],
    ['APROVADA', 'aprovado'],
    ['APROVADO', 'aprovado'],
    ['ASSIGNED', 'aprovado'],
    ['ATRIBUIDA', 'aprovado'],
    ['REJEITADA', 'rejeitado'],
    ['REJEITADO', 'rejeitado'],
  ])('maps legacy status %s to %s', (status, expected) => {
    expect(normalizeProposalStatus(status)).toBe(expected);
  });

  it.each(['SUBMITTED', 'UNDER_REVIEW', ''])('falls back to em_analise for %j', (status) => {
    expect(normalizeProposalStatus(status)).toBe('em_analise');
  });

  it('normalizes spaces and lowercase before mapping', () => {
    expect(normalizeProposalStatus('  approved  ')).toBe('aprovado');
  });
});
