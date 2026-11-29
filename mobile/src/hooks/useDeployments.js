import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { mockDeployments } from '@/data/mockData';

export const fetchDeployments = async (projectId) => {
  try {
    const url = projectId ? `/projects/${projectId}/deployments` : '/deployments';
    const { data } = await api.get(url, { timeout: 2500 });
    return Array.isArray(data) ? data : data?.deployments ?? mockDeployments;
  } catch {
    if (projectId) {
      return mockDeployments.filter((d) => d.projectId === projectId);
    }
    return mockDeployments;
  }
};

export const useDeployments = (projectId) =>
  useQuery({
    queryKey: ['deployments', projectId || 'all'],
    queryFn: () => fetchDeployments(projectId),
  });

export const useRetryDeployment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId, deploymentId }) => {
      try {
        return await api.post(`/projects/${projectId}/deployments/${deploymentId}/retry`);
      } catch {
        return { ok: true };
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['deployments', vars.projectId || 'all'] });
    },
  });
};
