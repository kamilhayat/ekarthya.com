import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllUsers,
  updateUserRole,
  deleteUser,
  UserFilterParams,
} from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { UserRole } from '@/server/models';
import { PaginatedResponse } from '@/types/pagination';

export interface UserRecord {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  addresses?: any[];
  createdAt?: string;
}

export function useUsers(filters?: UserFilterParams) {
  return useQuery<PaginatedResponse<UserRecord>>({
    queryKey: QUERY_KEYS.users(filters),
    queryFn: async () => {
      return await getAllUsers(filters);
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      newRole,
    }: {
      userId: string;
      newRole: UserRole;
    }) => {
      return await updateUserRole(userId, newRole);
    },
    onSuccess: (updatedUser) => {
      toast.success(`Role updated for ${updatedUser.name} to ${updatedUser.role}`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update role');
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      return await deleteUser(userId);
    },
    onSuccess: (deletedUser) => {
      toast.success(`User ${deletedUser.name || deletedUser.email} deleted successfully`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete user');
    },
  });
}

