import * as z from 'zod';

export const checkoutSchema = z.object({
  deliveryDate: z.string().optional(),
  paymentMethod: z.enum(['cod', 'online']),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
