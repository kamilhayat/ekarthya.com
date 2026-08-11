import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  CategoryFilterParams,
} from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { PaginatedResponse } from '@/types/pagination';
import { CategoryFormData } from '@/server/schemas';

export interface CategoryRecord {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  productsCount?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export function useCategories(filters?: CategoryFilterParams) {
  return useQuery<PaginatedResponse<CategoryRecord>>({
    queryKey: QUERY_KEYS.categories(filters),
    queryFn: async () => {
      return await getAllCategories(filters);
    },
  });
}

export function useCategory(id: string) {
  return useQuery<CategoryRecord>({
    queryKey: QUERY_KEYS.categoryById(id),
    queryFn: async (): Promise<CategoryRecord> => {
      const res = await getCategoryById(id);
      return res as unknown as CategoryRecord;
    },
    enabled: Boolean(id),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryData: CategoryFormData) => {
      return await createCategory(categoryData);
    },
    onSuccess: (newCategory) => {
      toast.success(`Category "${newCategory.name}" created successfully`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create category');
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CategoryFormData>;
    }) => {
      return await updateCategory(id, data);
    },
    onSuccess: (updatedCategory) => {
      toast.success(`Category "${updatedCategory.name}" updated successfully`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update category');
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await deleteCategory(id);
    },
    onSuccess: (deletedCategory) => {
      toast.success(`Category "${deletedCategory.name}" deleted successfully`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories() });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete category');
    },
  });
}
