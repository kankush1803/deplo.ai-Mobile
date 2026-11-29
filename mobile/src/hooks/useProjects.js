import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export const fetchProjects = async () => {
  const { data } = await api.get('/projects');
  return data;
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
