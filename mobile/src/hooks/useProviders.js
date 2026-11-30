import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';

export const useProviderConnections = () =>
  useQuery({
    queryKey: ['provider-connections'],
    queryFn: async () => {
      const { data } = await api.get('/provider/connections');
      return Array.isArray(data) ? data : [];
    },
  });

export const useConnectProvider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ provider, token, teamId }) => {
      const { data } = await api.post('/provider/connect', {
        provider,
        token,
        ...(teamId ? { teamId } : {}),
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider-connections'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};

export const useSyncProviders = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (provider) => {
      const url = provider ? `/provider/${provider}/sync` : '/provider/sync';
      const { data } = await api.post(url);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider-connections'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};

export const useDisconnectProvider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (provider) => {
      const { data } = await api.delete(`/provider/${provider}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider-connections'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};
