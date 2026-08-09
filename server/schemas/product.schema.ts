import { z } from 'zod';

export const productSchema = z.object({
  title: z.string().min(2, 'Product title must be at least 2 characters'),
  slug: z.string().optional(),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Price must be at least 0'),
  mrpPrice: z.number().optional(),
  stock: z.number().min(0, 'Stock must be at least 0'),
  sku: z.string().min(2, 'SKU is required').toUpperCase(),
  images: z.array(z.string()),
  isFeatured: z.boolean(),
  isBestSeller: z.boolean(),
  isActive: z.boolean(),
});

export type ProductFormData = z.infer<typeof productSchema>;
