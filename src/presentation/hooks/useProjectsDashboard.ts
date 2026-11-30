import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiProject, mapApiProject as mapProject } from '@/domain/projects/mapper';
import { serializeProjectStatus } from '@/domain/projects/status';
import { ProjectStatus } from '@/domain/projects/types';
import { ApiProposal, mapApiProposal as mapProposal } from '@/domain/proposals/mapper';
import { serializeProposalStatus } from '@/domain/proposals/status';
import { ProposalStatus } from '@/domain/proposals/types';
import type { Project } from '@/domain/projects/types';
import type { Proposal } from '@/domain/proposals/types';
import http from '@/presentation/lib/http';

const API_PROJECTS = '/projects';
const API_PROPOSALS = '/proposals';
const API_MY_PROPOSALS = '/proposals/mine';

type ApiListResponse<T> = {
  items: T[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type CreateProjectInput = {
  proposalId: string;
  courseId: string;
  title?: string;
  description?: string;
  /** yyyy-mm-dd */
  deadline?: string;
};

type DashboardTab = 'proposals' | 'projects';

type DashboardQueryResult = {
  projects: Project[];
  proposals: Proposal[];
  total: number;
  totalPages: number;
};

type UseProjectsDashboardOptions = {
  activeTab: DashboardTab;
  canListProjects: boolean;
  canListAllProposals: boolean;
  enabled: boolean;
  hasUser: boolean;
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
};

const fetchAllPages = async <T>(endpoint: string): Promise<T[]> => {
  const firstPage = await http.get<ApiListResponse<T>>(endpoint, {
    params: { page: 1, limit: 100 },
  });
  const items = [...firstPage.data.items];

  for (let currentPage = 2; currentPage <= Number(firstPage.data.totalPages); currentPage += 1) {
    const page = await http.get<ApiListResponse<T>>(endpoint, {
      params: { page: currentPage, limit: 100 },
    });
    items.push(...page.data.items);
  }

  return items;
};

const listDashboardData = async ({
  activeTab,
  canListProjects,
  canListAllProposals,
  hasUser,
  page,
  pageSize,
  search,
  status,
}: UseProjectsDashboardOptions): Promise<DashboardQueryResult> => {
  if (!hasUser) {
    throw new Error('Faça login para visualizar os dados.');
  }

  if (activeTab === 'projects') {
    if (!canListProjects) {
      throw new Error('Seu perfil não tem permissão para listar projetos.');
    }

    if (search || status) {
      const projects = (await fetchAllPages<ApiProject>(API_PROJECTS)).map(mapProject);
      const normalizedSearch = search?.toLowerCase();
      const filtered = projects.filter((project) => {
        const matchesSearch = !normalizedSearch
          || project.title.toLowerCase().includes(normalizedSearch)
          || project.description.toLowerCase().includes(normalizedSearch);
        const matchesStatus = !status || project.status === status;
        return matchesSearch && matchesStatus;
      });
      const start = (page - 1) * pageSize;

      return {
        projects: filtered.slice(start, start + pageSize),
        proposals: [],
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / pageSize),
      };
    }

    const response = await http.get<ApiListResponse<ApiProject>>(API_PROJECTS, {
      params: {
        page,
        limit: pageSize,
      },
    });

    return {
      projects: response.data.items.map(mapProject),
      proposals: [],
      total: Number(response.data.totalItems),
      totalPages: Number(response.data.totalPages),
    };
  }

  const endpoint = canListAllProposals ? API_PROPOSALS : API_MY_PROPOSALS;

  if (search || status) {
    const proposals = (await fetchAllPages<ApiProposal>(endpoint)).map(mapProposal);
    const normalizedSearch = search?.toLowerCase();
    const filtered = proposals.filter((proposal) => {
      const matchesSearch = !normalizedSearch
        || proposal.title.toLowerCase().includes(normalizedSearch)
        || proposal.description.toLowerCase().includes(normalizedSearch);
      const matchesStatus = !status || proposal.status === status;
      return matchesSearch && matchesStatus;
    });
    const start = (page - 1) * pageSize;

    return {
      projects: [],
      proposals: filtered.slice(start, start + pageSize),
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / pageSize),
    };
  }

  const response = await http.get<ApiListResponse<ApiProposal>>(endpoint, {
    params: { page, limit: pageSize },
  });

  return {
    projects: [],
    proposals: response.data.items.map(mapProposal),
    total: Number(response.data.totalItems),
    totalPages: Number(response.data.totalPages),
  };
};

export const useProjectsDashboard = (options: UseProjectsDashboardOptions) => {
  const queryClient = useQueryClient();
  const queryKey = ['projects-dashboard', options] as const;
  const dashboardQuery = useQuery({
    queryKey,
    enabled: options.enabled,
    queryFn: () => listDashboardData(options),
  });

  const invalidateDashboard = () => {
    queryClient.invalidateQueries({ queryKey: ['projects-dashboard'] });
  };

  const updateProjectStatusMutation = useMutation({
    mutationFn: async ({ projectId, status }: { projectId: string; status: ProjectStatus }) => {
      await http.put(`${API_PROJECTS}/${projectId}`, { status: serializeProjectStatus(status) });
    },
    onSuccess: invalidateDashboard,
  });

  const updateProposalStatusMutation = useMutation({
    mutationFn: async ({ proposalId, status, message }: { proposalId: string; status: ProposalStatus; message?: string }) => {
      await http.put(`${API_PROPOSALS}/${proposalId}`, {
        status: serializeProposalStatus(status),
        mediatorNotes: message,
      });
    },
    onSuccess: invalidateDashboard,
  });

  const createProjectMutation = useMutation({
    mutationFn: async ({ deadline, ...input }: CreateProjectInput) => {
      const response = await http.post<ApiProject>(API_PROJECTS, {
        ...input,
        status: serializeProjectStatus('pendente'),
        ...(deadline ? { deadline: new Date(`${deadline}T12:00:00`).toISOString() } : {}),
      });
      return mapProject(response.data);
    },
    onSuccess: invalidateDashboard,
  });

  return {
    projects: dashboardQuery.data?.projects ?? [],
    proposals: dashboardQuery.data?.proposals ?? [],
    total: dashboardQuery.data?.total ?? 0,
    totalPages: dashboardQuery.data?.totalPages ?? 1,
    loading: dashboardQuery.isLoading || dashboardQuery.isFetching,
    error: dashboardQuery.error instanceof Error ? dashboardQuery.error.message : null,
    updateProjectStatus: updateProjectStatusMutation.mutateAsync,
    updateProposalStatus: updateProposalStatusMutation.mutateAsync,
    createProject: createProjectMutation.mutateAsync,
    isCreatingProject: createProjectMutation.isPending,
  };
};
