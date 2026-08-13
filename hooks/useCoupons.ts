import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  CouponFilterParams,
} from '@/server/actions';
import { QUERY_KEYS } from '@/providers/queryKeys';
import { PaginatedResponse } from '@/types/pagination';
import { CouponFormData } from '@/server/schemas';
import { DiscountType } from '@/server/models';

export interface CouponRecord {
  _id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount: number;
  startDate?: string;
  expiryDate?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export function useCoupons(filters?: CouponFilterParams) {
  return useQuery<PaginatedResponse<CouponRecord>>({
    queryKey: QUERY_KEYS.coupons(filters),
    queryFn: async () => {
      return await getAllCoupons(filters);
    },
  });
}

export function useCoupon(id: string) {
  return useQuery<CouponRecord>({
    queryKey: QUERY_KEYS.couponById(id),
    queryFn: async (): Promise<CouponRecord> => {
      const res = await getCouponById(id);
      return res as unknown as CouponRecord;
    },
    enabled: Boolean(id),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (couponData: CouponFormData) => {
      return await createCoupon(couponData);
    },
    onSuccess: (newCoupon) => {
      toast.success(`Coupon "${newCoupon.code}" created successfully`);
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create coupon');
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CouponFormData>;
    }) => {
      return await updateCoupon(id, data);
    },
    onSuccess: (updatedCoupon) => {
      toast.success(`Coupon "${updatedCoupon.code}" updated successfully`);
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.couponById(String(updatedCoupon._id)),
      });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update coupon');
    },
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await deleteCoupon(id);
    },
    onSuccess: (deletedCoupon) => {
      toast.success(`Coupon "${deletedCoupon.code}" deleted successfully`);
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.couponById(String(deletedCoupon._id)),
      });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete coupon');
    },
  });
}
