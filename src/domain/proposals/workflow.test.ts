import { describe, expect, it } from 'vitest';
import { PROPOSAL_STATUSES } from './types';
import {
  canConvertToProject,
  getProposalJourney,
  getReviewActions,
  PROPOSAL_STATUS_TRANSITIONS,
} from './workflow';

describe('getReviewActions', () => {
  it('offers the full review set for proposals under review', () => {
    expect(getReviewActions({ status: 'em_analise' }).map((a) => a.id))
      .toEqual(['approve', 'pre_approve', 'request_info', 'reject']);
  });

  it('only allows reopening a rejected proposal', () => {
    expect(getReviewActions({ status: 'rejeitado' }).map((a) => a.target)).toEqual(['em_analise']);
  });

  it('freezes proposals that already became projects', () => {
    expect(getReviewActions({ status: 'aprovado', project: { id: 'p1', status: 'pendente' } })).toEqual([]);
  });

  it('never offers a transition the API would reject', () => {
    PROPOSAL_STATUSES.forEach((status) => {
      getReviewActions({ status }).forEach((action) => {
        // Keeping the same status is a note-only review, which the API accepts.
        if (action.target === status) return;
        expect(PROPOSAL_STATUS_TRANSITIONS[status]).toContain(action.target);
      });
    });
  });
});

describe('canConvertToProject', () => {
  it('is true only for approved proposals without a project', () => {
    expect(canConvertToProject({ status: 'aprovado' })).toBe(true);
    expect(canConvertToProject({ status: 'pre_aprovado' })).toBe(false);
    expect(canConvertToProject({ status: 'aprovado', project: { id: 'p1', status: 'pendente' } })).toBe(false);
  });
});

describe('getProposalJourney', () => {
  const states = (proposal: Parameters<typeof getProposalJourney>[0]) =>
    getProposalJourney(proposal).map((step) => step.state);

  it('marks review as the current step while in analysis', () => {
    expect(states({ status: 'em_analise' })).toEqual(['done', 'current', 'upcoming', 'upcoming']);
  });

  it('marks the decision as failed when rejected', () => {
    expect(states({ status: 'rejeitado' })).toEqual(['done', 'done', 'failed', 'upcoming']);
  });

  it('shows the project step in progress after conversion', () => {
    expect(states({ status: 'aprovado', project: { id: 'p1', status: 'em_desenvolvimento' } }))
      .toEqual(['done', 'done', 'done', 'current']);
  });

  it('labels pre-approved proposals explicitly', () => {
    expect(getProposalJourney({ status: 'pre_aprovado' })[1].label).toBe('Pré-aprovada');
  });
});
