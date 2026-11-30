import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export function normalizeDeployment(d) {
  if (!d) return d;
  const createdStr = d.createdAt ? new Date(d.createdAt).toLocaleString() : '—';
  const durationStr =
    typeof d.durationMs === 'number'
      ? `${Math.max(1, Math.round(d.durationMs / 1000))}s`
      : d.duration || '—';

  return {
    ...d,
    projectName: d.project?.name || d.projectName || 'Project',
    commitMessage: d.commitMsg || d.commitMessage || d.version || 'Deployment',
    commitSha: d.commitSha ? String(d.commitSha).slice(0, 7) : d.version || '—',
    branch: d.branch || 'main',
    author: d.provider ? String(d.provider).toUpperCase() : d.author || 'System',
    duration: durationStr,
    createdAtFormatted: createdStr,
  };
}

export const fetchDeployments = async (projectId) => {
  const url = projectId ? `/projects/${projectId}/deployments` : '/deployments';
  const { data } = await api.get(url);
  const list = Array.isArray(data) ? data : data?.deployments ?? [];
  return list.map(normalizeDeployment);
};

export const useDeployments = (projectId) =>
  useQuery({
    queryKey: ['deployments', projectId || 'all'],
    queryFn: () => fetchDeployments(projectId),
  });

export const useRetryDeployment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, deploymentId }) =>
      api.post(`/projects/${projectId}/deployments/${deploymentId}/retry`),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['deployments', vars.projectId || 'all'] });
      queryClient.invalidateQueries({ queryKey: ['deployments', 'all'] });
    },
  });
};
