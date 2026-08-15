import * as z from 'zod';

export const checkoutSchema = z.object({
  deliveryDate: z.string().optional(),
  paymentMethod: z.enum(['cod', 'online']),
  customNote: z.string().max(500, 'Custom note must be under 500 characters').optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
