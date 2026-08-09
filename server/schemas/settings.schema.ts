import { z } from 'zod';

export const storeSettingsSchema = z.object({
  storeName: z.string().min(2, 'Store name must be at least 2 characters'),
  supportEmail: z.string().email('Invalid email address'),
  supportPhone: z.string().min(5, 'Invalid phone number'),
  currencySymbol: z.string(),
  freeShippingMinAmount: z.number().min(0),
  standardShippingFee: z.number().min(0),
  announcementText: z.string().optional(),
  isAnnouncementActive: z.boolean(),
  maintenanceMode: z.boolean(),
});

export type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>;
