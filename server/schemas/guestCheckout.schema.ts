import * as z from 'zod';
import { addressSchema } from './address.schema';

export const guestCheckoutFormSchema = addressSchema.extend({
  email: z.string().email('Please enter a valid email address'),
  deliveryDate: z.string(),
  paymentMethod: z.enum(['cod', 'online']),
  customNote: z.string().max(500, 'Custom note must be under 500 characters').optional(),
});

export type GuestCheckoutFormData = z.infer<typeof guestCheckoutFormSchema>;
