import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  buildCompletionFormData,
  ProjectCompletionInput,
  ShowcaseProject,
} from '@/domain/projects/completion';
import http from '@/presentation/lib/http';

type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export const completeProjectRequest = async (projectId: string, input: ProjectCompletionInput) => {
  const response = await http.post(
    `/projects/${encodeURIComponent(projectId)}/complete`,
    buildCompletionFormData(input),
    // The client defaults to JSON; multipart lets the browser set the boundary.
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return response.data;
};

export const useCompleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, input }: { projectId: string; input: ProjectCompletionInput }) => (
      completeProjectRequest(projectId, input)
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-showcase'] });
    },
  });
};

export const fetchShowcase = async (page: number, limit: number): Promise<Paginated<ShowcaseProject>> => {
  const response = await http.get<Paginated<ShowcaseProject>>('/projects/showcase', { params: { page, limit } });
  return response.data;
};

export const useProjectShowcase = (page: number, limit: number) => useQuery({
  queryKey: ['project-showcase', page, limit],
  queryFn: () => fetchShowcase(page, limit),
  placeholderData: keepPreviousData,
});
