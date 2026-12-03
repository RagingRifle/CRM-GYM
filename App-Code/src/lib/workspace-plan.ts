import { useQuery } from '@tanstack/react-query';
import { API_CLIENT } from './api-client';
import { useAuth } from '@/features/auth/hooks/useAuth';

export const useWorkspacePlan = () => {
  const token = useAuth(state => state.token);
  return useQuery({
    queryKey: ['workspace-plan'],
    enabled: Boolean(token),
    staleTime: 30_000,
    refetchInterval: 30_000,
    queryFn: async () => (await API_CLIENT.get<{ name: string; features: string[] }>('/workspace-plan')).data,
  });
};
