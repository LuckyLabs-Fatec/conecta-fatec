'use client';
import { useState, useEffect } from 'react';
import Link from "next/link";
import { Header, useToast } from "@/presentation/components";
import { Filter, Search, Eye, Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectsFiltersSchema, type ProjectsFiltersFormValues } from "@/domain/projects/schemas/filters.schema";
import { usePagination } from "@/presentation/hooks/usePagination";
import { Pagination } from "@/presentation/components";
import { Project, ProjectStatus } from "@/domain/projects/types";
import { ProjectCard } from "@/presentation/components/molecules/ProjectCard";
import { ProjectModal } from "@/presentation/components/organisms/ProjectModal";
import { CompleteProjectModal } from "@/presentation/components/organisms/CompleteProjectModal";
import { Proposal, ProposalStatus } from "@/domain/proposals/types";
import { ProposalList } from "@/presentation/components/organisms/ProposalList";
import { ProposalModal } from "@/presentation/components/organisms/ProposalModal";
import { DashboardTabs } from "@/presentation/components/organisms/DashboardTabs";
import { useAuth } from "@/presentation/hooks/useAuth";
import { useProjectsDashboard } from "@/presentation/hooks/useProjectsDashboard";
import { formatCount } from "@/presentation/lib/pluralize";

const projectStatusConfig: Record<ProjectStatus, { label: string }> = {
    pendente: { label: 'Pendente' },
    em_desenvolvimento: { label: 'Em Desenvolvimento' },
    concluido: { label: 'Concluído' },
};

const proposalStatusConfig: Record<ProposalStatus, { label: string }> = {
    pre_aprovado: { label: 'Pré-aprovado' },
    aprovado: { label: 'Aprovado' },
    rejeitado: { label: 'Rejeitado' },
    em_analise: { label: 'Em Análise' },
};

export default function ProjectsPage() {
    const { user, isLoading: isAuthLoading, hasPermission } = useAuth();
    const { show } = useToast();
    const userRole = (user?.user_metadata?.role ?? user?.role ?? '').toLowerCase();
    const isSocietyUser = userRole === 'comunidade';
    const isStudentUser = userRole === 'estudante';
    const canListProjects = hasPermission('estudante');
    const canListAllProposals = hasPermission('mediador');
    const forcedProposalStatus = isStudentUser ? 'aprovado' : undefined;
    const pageTitle = isSocietyUser ? 'Minhas propostas' : 'Ver propostas';
    const [activeTab, setActiveTab] = useState<'proposals' | 'projects'>(() =>
        canListProjects ? 'projects' : 'proposals',
    );
    const visibleActiveTab = canListProjects ? activeTab : 'proposals';
    const activeStatusConfig = visibleActiveTab === 'projects'
        ? projectStatusConfig
        : proposalStatusConfig;

    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [completingProject, setCompletingProject] = useState<Project | null>(null);

    const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);

    const form = useForm<ProjectsFiltersFormValues>({
        resolver: zodResolver(projectsFiltersSchema),
        defaultValues: { status: '', search: '' },
        mode: 'onChange',
    });
    const filters = useWatch({ control: form.control });
    const {
        page,
        setPage,
        pageSize,
        setPageSize,
        setTotals,
    } = usePagination({ initialPage: 1, initialPageSize: 6, pageSizeOptions: [6, 9, 12, 24] });
    const {
        projects,
        proposals,
        total,
        totalPages,
        loading,
        error,
        updateProjectStatus,
        updateProposalStatus,
    } = useProjectsDashboard({
        activeTab: visibleActiveTab,
        canListProjects,
        canListAllProposals: canListAllProposals || isStudentUser,
        enabled: !isAuthLoading,
        hasUser: Boolean(user),
        page,
        pageSize,
        search: filters.search ?? '',
        status: visibleActiveTab === 'proposals' ? forcedProposalStatus ?? filters.status ?? '' : filters.status ?? '',
    });

    useEffect(() => {
        setTotals(total, totalPages);
    }, [setTotals, total, totalPages]);

    const handleUpdateStatus = async (newStatus: ProjectStatus) => {
        if (selectedProject) {
            try {
                await updateProjectStatus({ projectId: selectedProject.id, status: newStatus });

                const updatedProject = { ...selectedProject, status: newStatus };
                setSelectedProject(updatedProject);
                show({ message: 'Status atualizado com sucesso!', kind: 'success' });
            } catch (error) {
                console.error(error);
                show({ message: 'Erro ao atualizar status', kind: 'error' });
            }
        }
    };

    const handleAddUpdate = async (message: string) => {
        if (selectedProject) {
            const newUpdate = {
                id: Date.now().toString(),
                date: new Date().toISOString(),
                message,
                author: user?.user_metadata?.name || 'Usuário'
            };
            const updatedProject = {
                ...selectedProject,
                updates: [newUpdate, ...selectedProject.updates]
            };
            setSelectedProject(updatedProject);
            show({ message: 'Atualização adicionada (localmente)', kind: 'success' });
        }
    };

    const handleProposalStatusUpdate = async (status: ProposalStatus, message?: string) => {
        if (selectedProposal) {
            try {
                await updateProposalStatus({ proposalId: selectedProposal.id, status, message });

                const updated = { ...selectedProposal, status, mediatorNotes: message };
                setSelectedProposal(updated);
                show({ message: 'Proposta atualizada com sucesso!', kind: 'success' });
            } catch (error) {
                console.error(error);
                show({ message: 'Erro ao atualizar proposta', kind: 'error' });
            }
        }
    };

    return (
        <>
            <Header />
            <main className="min-h-screen bg-[var(--cps-silver-base)] py-8">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-[var(--cps-blue-base)] mb-2">
                                {pageTitle}
                            </h1>
                            <p className="text-[var(--cps-gray-text)]">
                                {isSocietyUser
                                    ? 'Acompanhe suas propostas enviadas e os projetos em andamento.'
                                    : 'Veja propostas disponíveis e acompanhe o desenvolvimento dos projetos.'}
                            </p>
                        </div>

                        {isSocietyUser && (
                            <Link
                                href="/submeter-proposta"
                                className="inline-flex items-center justify-center gap-2 rounded-[30px] bg-[var(--cps-blue-base)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--cps-blue-title-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-title-hover)] focus:ring-offset-2 md:mt-1"
                            >
                                <Plus size={18} />
                                Nova proposta
                            </Link>
                        )}
                    </div>

                    <DashboardTabs
                        activeTab={visibleActiveTab}
                        onTabChange={(tab) => { setActiveTab(tab); setPage(1); form.reset(); }}
                        projectsDisabled={!canListProjects}
                    />

                    {/* Filters */}
                    <div className="bg-white rounded-[30px] shadow-[var(--cps-shadow-1)] p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                            <div className="md:col-span-2">
                                <label htmlFor="search-input" className="block text-sm font-medium text-[var(--cps-gray-text)] mb-2">
                                    <Search size={16} className="inline mr-1" />
                                    Pesquisar
                                </label>
                                <input
                                    id="search-input"
                                    type="text"
                                    placeholder={visibleActiveTab === 'projects' ? "Buscar por projeto, estudante..." : "Buscar por título, descrição..."}
                                    {...form.register('search', { onChange: () => setPage(1) })}
                                    className="w-full px-3 py-2 border border-[var(--cps-gray-light)] rounded-[30px] focus:ring-2 focus:ring-[var(--cps-blue-base)] focus:border-[var(--cps-blue-base)] outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label htmlFor="status-select" className="block text-sm font-medium text-[var(--cps-gray-text)] mb-2">
                                    <Filter size={16} className="inline mr-1" />
                                    Status
                                </label>
                                <select
                                    id="status-select"
                                    {...form.register('status', { onChange: () => setPage(1) })}
                                    className="w-full px-3 py-2 border border-[var(--cps-gray-light)] rounded-[30px] focus:ring-2 focus:ring-[var(--cps-blue-base)] focus:border-[var(--cps-blue-base)] outline-none"
                                >
                                    <option value="">Todos os status</option>
                                    {Object.entries(activeStatusConfig).map(([key, config]) => (
                                        <option key={key} value={key}>{config.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-between items-center">
                            <span className="text-sm text-[var(--cps-gray-text)]">
                                {formatCount(total, 'item encontrado', 'itens encontrados')}
                            </span>
                            <button
                                onClick={() => { setPage(1); form.reset(); }}
                                className="text-sm text-[var(--cps-blue-base)] hover:text-[var(--cps-blue-title-hover)] font-medium"
                            >
                                Limpar filtros
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    {visibleActiveTab === 'projects' ? (
                        loading ? (
                            <div className="text-center py-12 text-[var(--cps-gray-text)]">Carregando projetos...</div>
                        ) : error ? (
                            <div className="text-center py-12 text-[var(--cps-feedback-cancelled)]">{error}</div>
                        ) : projects.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {projects.map(project => (
                                        <ProjectCard
                                            key={project.id}
                                            project={project}
                                            onViewDetails={setSelectedProject}
                                        />
                                    ))}
                                </div>
                                {totalPages > 1 && (
                                    <Pagination
                                        className="mt-6"
                                        page={page}
                                        totalPages={totalPages}
                                        pageSize={pageSize}
                                        onPageChange={(p) => setPage(p)}
                                        onPageSizeChange={(s) => setPageSize(s)}
                                        pageSizeOptions={[6, 9, 12, 24]}
                                    />
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <div className="text-[var(--cps-gray-text)] mb-4">
                                    <Eye size={64} className="mx-auto" />
                                </div>
                                <h3 className="text-lg font-medium text-[var(--cps-gray-text)] mb-2">
                                    Nenhum projeto encontrado
                                </h3>
                            </div>
                        )
                    ) : (
                        <>
                            <ProposalList
                                proposals={proposals}
                                loading={loading}
                                error={error}
                                onViewDetails={setSelectedProposal}
                            />
                            {!loading && !error && totalPages > 1 && (
                                <Pagination
                                    className="mt-6"
                                    page={page}
                                    totalPages={totalPages}
                                    pageSize={pageSize}
                                    onPageChange={(p) => setPage(p)}
                                    onPageSizeChange={(s) => setPageSize(s)}
                                    pageSizeOptions={[6, 9, 12, 24]}
                                />
                            )}
                        </>
                    )}
                </div>

                {/* Modals */}
                {selectedProject && (
                    <ProjectModal
                        project={selectedProject}
                        onClose={() => setSelectedProject(null)}
                        onUpdateStatus={handleUpdateStatus}
                        onAddUpdate={handleAddUpdate}
                        onRequestComplete={() => setCompletingProject(selectedProject)}
                    />
                )}

                {completingProject && (
                    <CompleteProjectModal
                        projectId={completingProject.id}
                        projectTitle={completingProject.title}
                        onClose={() => setCompletingProject(null)}
                        onCompleted={() => setSelectedProject(null)}
                    />
                )}

                {selectedProposal && (
                    <ProposalModal
                        proposal={selectedProposal}
                        onClose={() => setSelectedProposal(null)}
                        onUpdateStatus={handleProposalStatusUpdate}
                    />
                )}
            </main>
        </>
    );
}
