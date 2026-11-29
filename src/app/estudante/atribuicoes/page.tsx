'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { normalizeProjectStatus } from '@/domain/projects/status';
import type { ProjectStatus } from '@/domain/projects/types';
import { Button, Header, useToast } from '@/presentation/components';
import { CompleteProjectModal } from '@/presentation/components/organisms/CompleteProjectModal';
import { useAuth } from '@/presentation/hooks/useAuth';
import http from '@/presentation/lib/http';

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  pendente: 'Pendente',
  em_desenvolvimento: 'Em desenvolvimento',
  concluido: 'Concluído',
};

type Teammate = {
  id: string;
  name?: string;
  email: string;
};

type ProjectAssignment = {
  projectId: string;
  projectTitle: string;
  projectDescription: string;
  projectStatus: string;
  groupName?: string;
  teammates: Teammate[];
};

export default function StudentAssignmentsPage() {
  const router = useRouter();
  const { show } = useToast();
  const { isLoading, hasPermission } = useAuth();

  const [assignments, setAssignments] = useState<ProjectAssignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [completingAssignment, setCompletingAssignment] = useState<ProjectAssignment | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const canAccessAssignments = hasPermission('estudante');

  useEffect(() => {
    if (!isLoading && !canAccessAssignments) {
      router.push('/');
    }
  }, [canAccessAssignments, isLoading, router]);

  useEffect(() => {
    if (!canAccessAssignments) return;

    const loadAssignments = async () => {
      setLoadingAssignments(true);
      try {
        const response = await http.get<ProjectAssignment[]>('/project-students/my-assignments');
        setAssignments(response.data ?? []);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro ao carregar atribuições';
        show({ kind: 'error', message });
      } finally {
        setLoadingAssignments(false);
      }
    };

    void loadAssignments();
  }, [canAccessAssignments, show, reloadKey]);

  if (isLoading || !canAccessAssignments) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[var(--cps-silver-base)] py-8">
        <section className="max-w-5xl mx-auto px-4 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[var(--cps-blue-base)]">Minhas Atribuições</h1>
            <p className="text-[var(--cps-gray-text)] mt-1">
              Veja os projetos em que voce foi incluído e os colegas do seu grupo.
            </p>
          </div>

          {loadingAssignments ? (
            <div className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-6 text-[var(--cps-gray-text)]">Carregando atribuições...</div>
          ) : assignments.length === 0 ? (
            <div className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-6 text-[var(--cps-gray-text)]">
              Nenhuma atribuição encontrada para seu usuário.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {assignments.map((assignment) => (
                <article key={assignment.projectId} className="bg-white border border-[var(--cps-gray-light)] rounded-[30px] p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-[var(--cps-blue-base)]">{assignment.projectTitle}</h2>
                    <span className="inline-flex items-center rounded-full bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)] text-xs px-2.5 py-1 font-medium">
                      {PROJECT_STATUS_LABELS[normalizeProjectStatus(assignment.projectStatus)]}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--cps-gray-text)]">{assignment.projectDescription}</p>

                  <div className="bg-[var(--cps-silver-base)] border border-[var(--cps-gray-light)] rounded-[30px] p-3">
                    <p className="text-sm font-medium text-[var(--cps-gray-text)]">
                      Grupo: {assignment.groupName || 'Nao informado'}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[var(--cps-gray-text)] mb-2">Integrantes</h3>
                    <ul className="space-y-2">
                      {assignment.teammates.map((teammate) => (
                        <li key={teammate.id} className="text-sm text-[var(--cps-gray-text)] border border-[var(--cps-gray-light)] rounded-[30px] p-2">
                          <p className="font-medium">{teammate.name || 'Sem nome'}</p>
                          <p className="text-xs text-[var(--cps-gray-text)]">{teammate.email}</p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {normalizeProjectStatus(assignment.projectStatus) !== 'concluido' && (
                    <div className="flex justify-end pt-1">
                      <Button
                        label="Concluir projeto"
                        variant="primary"
                        size="small"
                        onClick={() => setCompletingAssignment(assignment)}
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {completingAssignment && (
          <CompleteProjectModal
            projectId={completingAssignment.projectId}
            projectTitle={completingAssignment.projectTitle}
            onClose={() => setCompletingAssignment(null)}
            onCompleted={() => setReloadKey((key) => key + 1)}
          />
        )}
      </main>
    </>
  );
}
