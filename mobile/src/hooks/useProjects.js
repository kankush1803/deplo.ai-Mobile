import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { mockProjects } from '@/data/mockData';

export const fetchProjects = async () => {
  try {
    const { data } = await api.get('/projects', { timeout: 2500 });
    return Array.isArray(data) ? data : data?.projects ?? mockProjects;
  } catch {
    return mockProjects;
  }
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
