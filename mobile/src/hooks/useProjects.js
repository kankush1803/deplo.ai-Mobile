import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

function deriveProjectStatus(p) {
  if (p.status) return p.status;
  const latest = Array.isArray(p.deployments) ? p.deployments[0] : null;
  if (!latest) return 'healthy';
  if (latest.status === 'error' || latest.status === 'failed') return 'failed';
  if (latest.status === 'building' || latest.status === 'queued') return 'degraded';
  return 'healthy';
}

function normalizeProject(p) {
  return {
    ...p,
    name: p.name || 'Untitled Project',
    framework: p.framework || 'Service',
    provider: p.provider || 'manual',
    domain: p.repoUrl || p.deployments?.[0]?.url || p.provider || '',
    deploymentsCount: Array.isArray(p.deployments) ? p.deployments.length : p.deploymentsCount ?? 0,
    status: deriveProjectStatus(p),
  };
}

export const fetchProjects = async () => {
  const { data } = await api.get('/projects');
  const list = Array.isArray(data) ? data : data?.projects ?? [];
  return list.map(normalizeProject);
};

export const useProjects = () =>
  useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  });

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (project) => api.post('/projects', project),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
};
