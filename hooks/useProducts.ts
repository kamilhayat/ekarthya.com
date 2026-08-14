import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  ProductFilterParams,
} from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { PaginatedResponse } from '@/types/pagination';
import { ProductFormData } from '@/server/schemas';

export interface ProductRecord {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  category: {
    _id: string;
    name: string;
    slug: string;
  } | string;
  price: number;
  mrpPrice?: number;
  stock: number;
  sku: string;
  images: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  avgRating?: number;
  reviewsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export function useProducts(filters?: ProductFilterParams) {
  return useQuery<PaginatedResponse<ProductRecord>>({
    queryKey: QUERY_KEYS.products(filters),
    queryFn: async () => {
      return await getAllProducts(filters);
    },
  });
}

export function useProduct(id: string) {
  return useQuery<ProductRecord>({
    queryKey: QUERY_KEYS.productById(id),
    queryFn: async (): Promise<ProductRecord> => {
      const res = await getProductById(id);
      return res as unknown as ProductRecord;
    },
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productData: ProductFormData) => {
      return await createProduct(productData);
    },
    onSuccess: (newProduct) => {
      toast.success(`Product "${newProduct.title}" created successfully`);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create product');
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ProductFormData>;
    }) => {
      return await updateProduct(id, data);
    },
    onSuccess: (updatedProduct) => {
      toast.success(`Product "${updatedProduct.title}" updated successfully`);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.productById(String(updatedProduct._id)) });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update product');
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await deleteProduct(id);
    },
    onSuccess: (deletedProduct) => {
      toast.success(`Product "${deletedProduct.title}" deleted successfully`);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete product');
    },
  });
}
