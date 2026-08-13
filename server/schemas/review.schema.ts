import { z } from 'zod';

export const createReviewSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(10, 'Review must be at least 10 characters')
    .max(1000, 'Review must be under 1000 characters'),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(10, 'Review must be at least 10 characters')
    .max(1000, 'Review must be under 1000 characters'),
});

export type CreateReviewData = z.infer<typeof createReviewSchema>;
export type UpdateReviewData = z.infer<typeof updateReviewSchema>;
