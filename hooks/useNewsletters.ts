import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getAllNewsletters, toggleNewsletterStatus, deleteNewsletter } from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { CommonFilterParams } from '@/lib/mongoQueryBuilder';

export function useNewsletters(filters?: CommonFilterParams & { status?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.newsletters(filters),
    queryFn: async () => {
      const res = await getAllNewsletters(filters);
      return res;
    },
  });
}

export function useToggleNewsletterStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await toggleNewsletterStatus(id);
    },
    onSuccess: (data: any) => {
      const statusText = data?.isSubscribed ? 'active' : 'inactive';
      toast.success(`Subscriber status updated to ${statusText}`);
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update subscriber status');
    },
  });
}

export function useDeleteNewsletter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await deleteNewsletter(id);
    },
    onSuccess: () => {
      toast.success('Subscriber removed successfully');
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete subscriber');
    },
  });
}
