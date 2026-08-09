import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUserAddresses,
  addUserAddress,
  updateUserAddress,
  removeUserAddress,
} from '@/server/actions/address.action';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { toast } from 'sonner';

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other' | string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  pincode?: string;
  state?: string;
}

export function useAddresses() {
  return useQuery({
    queryKey: QUERY_KEYS.addresses(),
    queryFn: async () => {
      const res = await getUserAddresses();
      return res?.data || [];
    },
  });
}

export function useAddAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      return await addUserAddress(data);
    },
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Address "${res.data?.label || 'New'}" saved to account!`);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.addresses() });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to add address');
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await updateUserAddress(id, data);
    },
    onSuccess: (res) => {
      if (res?.success) {
        toast.success(`Address "${res.data?.label}" updated!`);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.addresses() });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update address');
    },
  });
}

export function useRemoveAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (addressId: string) => {
      return await removeUserAddress(addressId);
    },
    onSuccess: () => {
      toast.info('Address removed successfully');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.addresses() });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete address');
    },
  });
}
