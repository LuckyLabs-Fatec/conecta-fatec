import { describe, expect, it } from 'vitest';
import { getDeadlineState, mapApiProject } from './mapper';
import { mapApiProposal } from '../proposals/mapper';

describe('mapApiProject', () => {
  it('maps course, team and deadline from the API', () => {
    const project = mapApiProject({
      id: '1',
      title: 'Horta',
      description: 'Desc',
      status: 'IN_DEVELOPMENT',
      deadline: '2026-12-10T12:00:00.000Z',
      proposalId: 'prop-1',
      courseName: 'ADS',
      students: [{ userId: 'u1', name: null, email: 'a@fatec.sp.gov.br', groupName: 'Grupo A' }],
    });

    expect(project).toMatchObject({
      status: 'em_desenvolvimento',
      courseName: 'ADS',
      proposalId: 'prop-1',
      expectedEndDate: '2026-12-10T12:00:00.000Z',
      members: [{ id: 'u1', name: 'a@fatec.sp.gov.br', groupName: 'Grupo A' }],
    });
    expect(project.completion).toBeUndefined();
  });
});

describe('getDeadlineState', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');

  it.each([
    ['2026-11-28T12:00:00.000Z', 'overdue'],
    ['2026-12-05T12:00:00.000Z', 'soon'],
    ['2027-02-01T12:00:00.000Z', 'ok'],
  ])('deadline %s is %s', (deadline, expected) => {
    expect(getDeadlineState({ expectedEndDate: deadline, status: 'pendente' }, now)).toBe(expected);
  });

  it('ignores deadlines of completed projects', () => {
    expect(getDeadlineState({ expectedEndDate: '2020-01-01', status: 'concluido' }, now)).toBe('none');
  });
});

describe('mapApiProposal', () => {
  it('keeps the persisted mediator feedback and the linked project', () => {
    const proposal = mapApiProposal({
      id: 'p',
      title: 'T',
      description: 'D',
      submissionDate: '2026-11-01',
      status: 'APPROVED',
      user: { id: 'u', email: 'autor@example.com', name: 'Autora' },
      optionalContactPhone: '11999999999',
      mediatorNotes: 'Ótima ideia',
      reviewedAt: '2026-11-02',
      suggestedCourseId: 'c1',
      project: { id: 'proj', status: 'PENDING' },
    });

    expect(proposal).toMatchObject({
      status: 'aprovado',
      submittedBy: { id: 'u', name: 'Autora', email: 'autor@example.com', phone: '11999999999' },
      mediatorNotes: 'Ótima ideia',
      suggestedCourseId: 'c1',
      project: { id: 'proj', status: 'pendente' },
    });
  });
});
