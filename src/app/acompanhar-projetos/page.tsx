'use client';
import { useEffect, useState } from 'react';
import Link from "next/link";
import { Plus, Search, Users, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Header, Pagination, useToast } from "@/presentation/components";
import { projectsFiltersSchema, type ProjectsFiltersFormValues } from "@/domain/projects/schemas/filters.schema";
import { Project, ProjectStatus } from "@/domain/projects/types";
import { Proposal, ProposalStatus } from "@/domain/proposals/types";
import { PROJECT_STATUS_META, PROPOSAL_STATUS_META, StatusMeta } from "@/presentation/components/atoms/StatusBadge";
import { DashboardEmptyState, DashboardSkeleton } from "@/presentation/components/molecules/DashboardStates";
import { ProjectCard } from "@/presentation/components/molecules/ProjectCard";
import { CompleteProjectModal } from "@/presentation/components/organisms/CompleteProjectModal";
import { DashboardTabs } from "@/presentation/components/organisms/DashboardTabs";
import { ProjectModal } from "@/presentation/components/organisms/ProjectModal";
import { ProposalList } from "@/presentation/components/organisms/ProposalList";
import { ProposalModal } from "@/presentation/components/organisms/ProposalModal";
import { useAuth } from "@/presentation/hooks/useAuth";
import { usePagination } from "@/presentation/hooks/usePagination";
import { CreateProjectInput, useProjectsDashboard } from "@/presentation/hooks/useProjectsDashboard";
import { getApiErrorMessage } from "@/presentation/lib/apiError";
import { formatCount } from "@/presentation/lib/pluralize";

type Tab = 'proposals' | 'projects';

const PAGE_SIZE_OPTIONS = [6, 9, 12, 24];
const SEARCH_DEBOUNCE_MS = 300;

/** Order in which statuses appear as filter chips (follows the journey). */
const PROPOSAL_FILTERS: ProposalStatus[] = ['em_analise', 'pre_aprovado', 'aprovado', 'rejeitado'];
const PROJECT_FILTERS: ProjectStatus[] = ['pendente', 'em_desenvolvimento', 'concluido'];

const useDebouncedValue = <T,>(value: T, delay: number): T => {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
};

const FilterChip = ({ active, label, title, onClick }: { active: boolean; label: string; title?: string; onClick: () => void }) => (
    <button
        type="button"
        aria-pressed={active}
        title={title}
        onClick={onClick}
        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] ${active
            ? 'border-[var(--cps-blue-base)] bg-[var(--cps-blue-base)] text-white'
            : 'border-[var(--cps-gray-light)] bg-white text-[var(--cps-gray-text)] hover:border-[var(--cps-blue-base)] hover:text-[var(--cps-blue-base)]'}`}
    >
        {label}
    </button>
);

export default function ProjectsPage() {
    const { user, isLoading: isAuthLoading, hasPermission } = useAuth();
    const { show } = useToast();
    const userRole = (user?.user_metadata?.role ?? user?.role ?? '').toLowerCase();
    const isSocietyUser = userRole === 'comunidade';
    const isStudentUser = userRole === 'estudante';
    const isMediator = hasPermission('mediador');
    const canListProjects = hasPermission('estudante');
    const forcedProposalStatus: ProposalStatus | undefined = isStudentUser ? 'aprovado' : undefined;

    // Mediators start on their review inbox; students on the projects they can join.
    const [activeTab, setActiveTab] = useState<Tab | null>(null);
    const defaultTab: Tab = canListProjects && !isMediator ? 'projects' : 'proposals';
    const visibleActiveTab: Tab = canListProjects ? activeTab ?? defaultTab : 'proposals';

    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [completingProject, setCompletingProject] = useState<Project | null>(null);
    const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);

    const form = useForm<ProjectsFiltersFormValues>({
        resolver: zodResolver(projectsFiltersSchema),
        defaultValues: { status: '', search: '' },
        mode: 'onChange',
    });
    const filters = useWatch({ control: form.control });
    const search = useDebouncedValue((filters.search ?? '').trim(), SEARCH_DEBOUNCE_MS);
    const statusFilter = filters.status ?? '';

    const { page, setPage, pageSize, setPageSize, setTotals } = usePagination({
        initialPage: 1,
        initialPageSize: 6,
        pageSizeOptions: PAGE_SIZE_OPTIONS,
    });

    const {
        projects,
        proposals,
        total,
        totalPages,
        loading,
        error,
        updateProjectStatus,
        updateProposalStatus,
        createProject,
    } = useProjectsDashboard({
        activeTab: visibleActiveTab,
        canListProjects,
        canListAllProposals: isMediator || isStudentUser,
        enabled: !isAuthLoading,
        hasUser: Boolean(user),
        page,
        pageSize,
        search: search.length >= 2 ? search : '',
        status: visibleActiveTab === 'proposals' ? forcedProposalStatus ?? statusFilter : statusFilter,
    });

    useEffect(() => {
        setTotals(total, totalPages);
    }, [setTotals, total, totalPages]);

    const switchTab = (tab: Tab, nextSearch = '') => {
        setActiveTab(tab);
        setPage(1);
        form.reset({ status: '', search: nextSearch });
    };

    const setStatusFilter = (status: string) => {
        form.setValue('status', status as ProjectsFiltersFormValues['status']);
        setPage(1);
    };

    const handleUpdateProjectStatus = async (newStatus: ProjectStatus) => {
        if (!selectedProject) return;
        try {
            await updateProjectStatus({ projectId: selectedProject.id, status: newStatus });
            setSelectedProject({ ...selectedProject, status: newStatus });
            show({ message: 'Status do projeto atualizado.', kind: 'success' });
        } catch (updateError) {
            show({ message: getApiErrorMessage(updateError, 'Erro ao atualizar o status do projeto.'), kind: 'error' });
        }
    };

    const handleReviewProposal = async (status: ProposalStatus, message: string) => {
        if (!selectedProposal) return;
        try {
            await updateProposalStatus({ proposalId: selectedProposal.id, status, message });
            setSelectedProposal({
                ...selectedProposal,
                status,
                mediatorNotes: message,
                reviewedAt: new Date().toISOString(),
            });
            show({ message: `Proposta marcada como "${PROPOSAL_STATUS_META[status].label.toLowerCase()}". O autor foi notificado.`, kind: 'success' });
        } catch (reviewError) {
            show({ message: getApiErrorMessage(reviewError, 'Erro ao atualizar a proposta.'), kind: 'error' });
            throw reviewError;
        }
    };

    const handleCreateProject = async (input: CreateProjectInput) => {
        try {
            const project = await createProject(input);
            show({ message: 'Projeto criado! Agora atribua os estudantes.', kind: 'success' });
            setSelectedProposal(null);
            switchTab('projects');
            setSelectedProject(project);
        } catch (createError) {
            show({ message: getApiErrorMessage(createError, 'Erro ao criar o projeto.'), kind: 'error' });
            throw createError;
        }
    };

    /** Projects default to the proposal title, so searching by it surfaces the project card. */
    const handleOpenProject = () => {
        const title = selectedProposal?.title.slice(0, 100) ?? '';
        setSelectedProposal(null);
        switchTab('projects', title);
    };

    const isProjectsTab = visibleActiveTab === 'projects';
    const statusFilters: Array<[string, StatusMeta]> = isProjectsTab
        ? PROJECT_FILTERS.map((s) => [s, PROJECT_STATUS_META[s]])
        : PROPOSAL_FILTERS.map((s) => [s, PROPOSAL_STATUS_META[s]]);
    const showStatusFilters = !(visibleActiveTab === 'proposals' && forcedProposalStatus);
    const hasActiveFilters = Boolean(filters.search) || Boolean(statusFilter);

    const pageTitle = isSocietyUser ? 'Minhas propostas' : isMediator ? 'Painel de propostas e projetos' : 'Propostas e projetos';
    const pageSubtitle = isSocietyUser
        ? 'Acompanhe a análise das suas propostas e veja quando elas viram projetos.'
        : isMediator
            ? 'Analise novas propostas, transforme as aprovadas em projetos e acompanhe a execução.'
            : 'Veja as propostas aprovadas e acompanhe os projetos em andamento.';

    const pagination = !loading && !error && totalPages > 1 && (
        <Pagination
            className="mt-6"
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={(p) => setPage(p)}
            onPageSizeChange={(s) => setPageSize(s)}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
        />
    );

    return (
        <>
            <Header />
            <main className="min-h-screen bg-[var(--cps-silver-base)] py-8">
                <div className="mx-auto max-w-7xl px-4">
                    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h1 className="mb-1 text-3xl font-bold text-[var(--cps-blue-base)]">{pageTitle}</h1>
                            <p className="max-w-2xl text-[var(--cps-gray-text)]">{pageSubtitle}</p>
                        </div>

                        {isSocietyUser && (
                            <Link
                                href="/submeter-proposta"
                                className="inline-flex items-center justify-center gap-2 rounded-[30px] bg-[var(--cps-blue-base)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--cps-shadow-1)] transition-colors hover:bg-[var(--cps-blue-title-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] focus:ring-offset-2"
                            >
                                <Plus size={18} aria-hidden="true" />
                                Nova proposta
                            </Link>
                        )}
                        {isMediator && (
                            <Link
                                href="/mediador/atribuicoes"
                                className="inline-flex items-center justify-center gap-2 rounded-[30px] border border-[var(--cps-blue-base)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--cps-blue-base)] transition-colors hover:bg-[var(--cps-gray-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] focus:ring-offset-2"
                            >
                                <Users size={18} aria-hidden="true" />
                                Atribuir grupos
                            </Link>
                        )}
                    </div>

                    {canListProjects && (
                        <DashboardTabs
                            activeTab={visibleActiveTab}
                            onTabChange={(tab) => switchTab(tab)}
                            projectsDisabled={!canListProjects}
                        />
                    )}

                    {/* Toolbar */}
                    <div className="mb-6 rounded-[30px] bg-white p-4 shadow-[var(--cps-shadow-1)] sm:p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                            <div className="relative lg:w-80">
                                <label htmlFor="search-input" className="sr-only">Pesquisar</label>
                                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--cps-gray-text)]" aria-hidden="true" />
                                <input
                                    id="search-input"
                                    type="search"
                                    placeholder={isProjectsTab ? 'Buscar projetos...' : 'Buscar propostas...'}
                                    {...form.register('search', { onChange: () => setPage(1) })}
                                    className="w-full rounded-[30px] border border-[var(--cps-gray-light)] py-2.5 pl-11 pr-4 text-sm outline-none focus:border-[var(--cps-blue-base)] focus:ring-2 focus:ring-[var(--cps-blue-highlight)]"
                                />
                            </div>

                            {showStatusFilters ? (
                                <div role="group" aria-label="Filtrar por status" className="flex flex-wrap gap-2">
                                    <FilterChip active={!statusFilter} label="Todos" onClick={() => setStatusFilter('')} />
                                    {statusFilters.map(([value, meta]) => (
                                        <FilterChip
                                            key={value}
                                            active={statusFilter === value}
                                            label={meta.label}
                                            title={meta.hint}
                                            onClick={() => setStatusFilter(statusFilter === value ? '' : value)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-[var(--cps-gray-text)]">Mostrando apenas propostas aprovadas.</p>
                            )}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[var(--cps-gray-light)] pt-3 text-sm">
                            <span className="text-[var(--cps-gray-text)]" aria-live="polite">
                                {loading ? 'Buscando...' : formatCount(total, 'item encontrado', 'itens encontrados')}
                            </span>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={() => { setPage(1); form.reset({ status: '', search: '' }); }}
                                    className="inline-flex items-center gap-1 font-medium text-[var(--cps-blue-base)] hover:text-[var(--cps-blue-title-hover)]"
                                >
                                    <X size={14} aria-hidden="true" />
                                    Limpar filtros
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    {isProjectsTab ? (
                        loading ? (
                            <DashboardSkeleton label="Carregando projetos" />
                        ) : error ? (
                            <DashboardEmptyState tone="error" title="Não foi possível carregar os projetos" description={error} />
                        ) : projects.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {projects.map(project => (
                                    <ProjectCard key={project.id} project={project} onViewDetails={setSelectedProject} />
                                ))}
                            </div>
                        ) : (
                            <DashboardEmptyState
                                title={hasActiveFilters ? 'Nenhum projeto corresponde aos filtros' : 'Nenhum projeto ainda'}
                                description={isMediator
                                    ? 'Projetos são criados a partir de propostas aprovadas, na aba Propostas.'
                                    : 'Assim que uma proposta for aprovada e virar projeto, ela aparecerá aqui.'}
                                action={isMediator && !hasActiveFilters ? (
                                    <button
                                        type="button"
                                        onClick={() => { switchTab('proposals'); setStatusFilter('aprovado'); }}
                                        className="rounded-[30px] bg-[var(--cps-blue-base)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--cps-blue-title-hover)]"
                                    >
                                        Ver propostas aprovadas
                                    </button>
                                ) : undefined}
                            />
                        )
                    ) : (
                        <ProposalList
                            proposals={proposals}
                            loading={loading}
                            error={error}
                            onViewDetails={setSelectedProposal}
                            showNextStep={isMediator}
                            emptyTitle={hasActiveFilters ? 'Nenhuma proposta corresponde aos filtros' : isSocietyUser ? 'Você ainda não enviou propostas' : 'Nenhuma proposta por aqui'}
                            emptyDescription={isSocietyUser
                                ? 'Conte para a Fatec uma ideia ou necessidade da sua comunidade.'
                                : 'Tente ajustar os filtros ou aguarde novas submissões.'}
                            emptyAction={isSocietyUser && !hasActiveFilters ? (
                                <Link href="/submeter-proposta" className="rounded-[30px] bg-[var(--cps-blue-base)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--cps-blue-title-hover)]">
                                    Enviar primeira proposta
                                </Link>
                            ) : undefined}
                        />
                    )}
                    {pagination}
                </div>

                {/* Modals */}
                {selectedProject && (
                    <ProjectModal
                        project={selectedProject}
                        onClose={() => setSelectedProject(null)}
                        onUpdateStatus={handleUpdateProjectStatus}
                        onRequestComplete={() => {
                            setCompletingProject(selectedProject);
                            setSelectedProject(null);
                        }}
                    />
                )}

                {completingProject && (
                    <CompleteProjectModal
                        projectId={completingProject.id}
                        projectTitle={completingProject.title}
                        onClose={() => setCompletingProject(null)}
                    />
                )}

                {selectedProposal && (
                    <ProposalModal
                        proposal={selectedProposal}
                        onClose={() => setSelectedProposal(null)}
                        onUpdateStatus={isMediator ? handleReviewProposal : undefined}
                        onCreateProject={isMediator ? handleCreateProject : undefined}
                        onOpenProject={handleOpenProject}
                    />
                )}
            </main>
        </>
    );
}
