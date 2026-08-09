import * as z from 'zod';

export const addressSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid 10-digit phone number'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().min(5, 'Please enter full shipping address'),
  pincode: z
    .string()
    .min(6, 'Pincode must be 6 digits')
    .max(6, 'Pincode must be 6 digits')
    .regex(/^\d+$/, 'Pincode must contain numbers only'),
  state: z.string().min(2, 'State is required'),
  label: z.enum(['Home', 'Work', 'Other']),
});

export type AddressFormData = z.infer<typeof addressSchema>;
