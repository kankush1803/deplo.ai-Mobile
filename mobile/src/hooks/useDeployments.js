import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export const fetchDeployments = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/deployments`);
  return data;
};

export const useDeployments = (projectId) =>
  useQuery({
    queryKey: ['deployments', projectId],
    queryFn: () => fetchDeployments(projectId),
    enabled: !!projectId,
  });

export const useRetryDeployment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, deploymentId }) =>
      api.post(`/projects/${projectId}/deployments/${deploymentId}/retry`),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['deployments', vars.projectId] });
    },
  });
};
