import * as z from 'zod';
import { addressSchema } from './address.schema';

export const guestCheckoutFormSchema = addressSchema.extend({
  email: z.string().email('Please enter a valid email address'),
  deliveryDate: z.string(),
  paymentMethod: z.enum(['cod', 'online']),
});

export type GuestCheckoutFormData = z.infer<typeof guestCheckoutFormSchema>;
