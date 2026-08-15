import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  createReview,
  updateReview,
  getProductReviews,
  getUserReviewForProduct,
  getUserReviews,
  getReviewableProducts,
  canUserReviewProduct,
} from '@/server/actions/review.action';
import {
  CreateReviewData,
  UpdateReviewData,
} from '@/server/schemas/review.schema';
import { QUERY_KEYS } from '@/providers/queryKeys';

export interface ReviewRecord {
  id: string;
  userId: string;
  author: string;
  productId: string;
  product?: {
    id: string;
    title: string;
    slug: string;
    images: string[];
  };
  orderId: string;
  rating: number;
  comment: string;
  images?: string[];
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewStats {
  avgRating: number;
  reviewsCount: number;
}

export interface ReviewableProduct {
  productId: string;
  title: string;
  slug: string;
  image: string;
  orderId: string;
  orderNumber: string;
  avgRating: number;
  reviewsCount: number;
}

export interface ReviewEligibility {
  canReview: boolean;
  hasReviewed: boolean;
}

export function useProductReviews(
  productId: string,
  initial?: { reviews: ReviewRecord[]; stats: ReviewStats },
) {
  return useQuery({
    queryKey: QUERY_KEYS.productReviews(productId),
    queryFn: async () => {
      const res = await getProductReviews(productId);
      return {
        reviews: (res?.data ?? []) as ReviewRecord[],
        stats: (res?.stats ?? { avgRating: 0, reviewsCount: 0 }) as ReviewStats,
      };
    },
    enabled: Boolean(productId),
    initialData: initial,
  });
}

export function useUserReviewForProduct(
  productId: string,
  initial?: ReviewRecord | null,
) {
  return useQuery({
    queryKey: QUERY_KEYS.userReviewForProduct(productId),
    queryFn: async () => {
      const res = await getUserReviewForProduct(productId);
      return (res?.data ?? null) as ReviewRecord | null;
    },
    enabled: Boolean(productId),
    initialData: initial,
  });
}

export function useCanReviewProduct(
  productId: string,
  initial?: ReviewEligibility,
) {
  return useQuery({
    queryKey: QUERY_KEYS.canReviewProduct(productId),
    queryFn: async () => {
      const res = await canUserReviewProduct(productId);
      return {
        canReview: res?.canReview ?? false,
        hasReviewed: res?.hasReviewed ?? false,
      };
    },
    enabled: Boolean(productId),
    initialData: initial,
  });
}

export function useUserReviews() {
  return useQuery({
    queryKey: QUERY_KEYS.userReviews(),
    queryFn: async () => {
      const res = await getUserReviews();
      return (res?.data ?? []) as ReviewRecord[];
    },
  });
}

export function useReviewableProducts() {
  return useQuery({
    queryKey: QUERY_KEYS.reviewableProducts(),
    queryFn: async () => {
      const res = await getReviewableProducts();
      return (res?.data ?? []) as ReviewableProduct[];
    },
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateReviewData) => createReview(data),
    onSuccess: (res, variables) => {
      if (res?.success) {
        toast.success('Thank you for your review!');
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.productReviews(variables.productId),
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.userReviewForProduct(variables.productId),
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.canReviewProduct(variables.productId),
        });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userReviews() });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.reviewableProducts(),
        });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products() });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.productById(variables.productId),
        });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit review');
    },
  });
}

export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      reviewId,
      productId,
      data,
    }: {
      reviewId: string;
      productId: string;
      data: UpdateReviewData;
    }) => updateReview(reviewId, data),
    onSuccess: (res, variables) => {
      if (res?.success) {
        toast.success('Review updated successfully');
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.productReviews(variables.productId),
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.userReviewForProduct(variables.productId),
        });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userReviews() });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.products() });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.productById(variables.productId),
        });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update review');
    },
  });
}
