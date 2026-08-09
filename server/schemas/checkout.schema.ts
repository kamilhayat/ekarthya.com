import * as z from 'zod';

export const checkoutSchema = z.object({
  deliveryDate: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
