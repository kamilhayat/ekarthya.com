import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllContactMessages,
  markContactMessageRead,
  deleteContactMessage,
  ContactMessageFilterParams,
} from '@/server/actions/contact.action';
import { QUERY_KEYS } from '@/providers/queryKeys';

export function useContactMessages(filters?: ContactMessageFilterParams) {
  return useQuery({
    queryKey: QUERY_KEYS.contactMessages(filters),
    queryFn: async () => getAllContactMessages(filters),
  });
}

export function useMarkContactMessageRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => markContactMessageRead(id),
    onSuccess: () => {
      toast.success('Message marked as read');
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to mark message as read');
    },
  });
}

export function useDeleteContactMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => deleteContactMessage(id),
    onSuccess: () => {
      toast.success('Message deleted');
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete message');
    },
  });
}
