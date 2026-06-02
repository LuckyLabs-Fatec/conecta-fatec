import { describe, expect, it } from 'vitest';
import { assignmentSchema } from './assignment.schema';
import {
  dashboardStatusEnum,
  projectStatusEnum,
  projectsFiltersSchema,
  proposalStatusEnum,
} from './filters.schema';

describe('assignmentSchema', () => {
  const assignment = {
    curso: 'DSM',
    turma: 'Primeiro semestre',
    semestre: '2026-1',
    professor: 'Professor',
  };

  it('accepts a complete assignment', () => {
    expect(assignmentSchema.parse(assignment)).toEqual(assignment);
  });

  it.each(['curso', 'turma', 'semestre', 'professor'])('requires %s', (field) => {
    expect(assignmentSchema.safeParse({ ...assignment, [field]: '' }).success).toBe(false);
  });
});

describe('projectsFiltersSchema', () => {
  it('exports the available project statuses', () => {
    expect(projectStatusEnum).toEqual([
      'em_desenvolvimento',
      'pendente',
      'concluido',
    ]);
  });

  it('exports the available proposal statuses', () => {
    expect(proposalStatusEnum).toEqual([
      'pre_aprovado',
      'aprovado',
      'rejeitado',
      'em_analise',
    ]);
  });

  it('exports the combined dashboard statuses', () => {
    expect(dashboardStatusEnum).toEqual([
      'em_desenvolvimento',
      'pendente',
      'concluido',
      'pre_aprovado',
      'aprovado',
      'rejeitado',
      'em_analise',
    ]);
  });

  it('uses empty defaults', () => {
    expect(projectsFiltersSchema.parse({})).toEqual({ status: '', search: '' });
  });

  it('trims search and accepts a project status', () => {
    expect(projectsFiltersSchema.parse({ status: 'concluido', search: '  horta  ' })).toEqual({
      status: 'concluido',
      search: 'horta',
    });
  });

  it('accepts a proposal status', () => {
    expect(projectsFiltersSchema.parse({ status: 'pre_aprovado' })).toEqual({
      status: 'pre_aprovado',
      search: '',
    });
  });

  it.each([
    { status: 'invalid' },
    { status: 'testando' },
    { status: 'aprovada' },
    { search: 'a' },
    { search: 'a'.repeat(101) },
  ])('rejects invalid filters', (filters) => {
    expect(projectsFiltersSchema.safeParse(filters).success).toBe(false);
  });
});
