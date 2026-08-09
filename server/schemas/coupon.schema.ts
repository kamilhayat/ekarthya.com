import { z } from 'zod';

export const couponApplySchema = z.object({
  code: z.string().min(1, 'Coupon code is required').toUpperCase(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .min(3, 'Coupon code must be at least 3 characters')
    .toUpperCase(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().min(0, 'Discount value must be at least 0'),
  minOrderAmount: z.number().optional(),
  maxDiscountAmount: z.number().optional(),
  usageLimit: z.number().optional(),
  expiryDate: z.string().optional(),
  isActive: z.boolean(),
});

export type CouponApplyFormData = z.infer<typeof couponApplySchema>;
export type CouponFormData = z.infer<typeof couponSchema>;
