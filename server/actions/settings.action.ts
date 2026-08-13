'use server';

import connectToDatabase from '@/server/mongoose';
import StoreSettings from '@/server/models/settings.model';
import {
  storeSettingsSchema,
  StoreSettingsFormData,
} from '@/server/schemas/settings.schema';
import {
  toPlainObject,
  handleServerError,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';

export async function getStoreSettings() {
  try {
    await connectToDatabase();
    let settings = await StoreSettings.findOne();

    if (!settings) {
      settings = await StoreSettings.create({
        storeName: 'Blossom & DIY Craft Co',
        supportEmail: 'support@blossomcraft.com',
        supportPhone: '+91 98765 43210',
        currencySymbol: '₹',
        freeShippingMinAmount: 999,
        standardShippingFee: 99,
        announcementText:
          '🌸 Fresh Handmade Floral Bouquets Delivered Across India! Free Delivery on ₹999+',
        isAnnouncementActive: true,
        maintenanceMode: false,
      });
    }

    return toPlainObject(settings);
  } catch (error) {
    handleServerError(error, 'Failed to fetch store settings');
  }
}

export async function updateStoreSettings(
  rawSettingsData: StoreSettingsFormData,
) {
  try {
    await requireAdmin();
    const validatedData = storeSettingsSchema.parse(rawSettingsData);
    await connectToDatabase();

    let settings = await StoreSettings.findOne();

    if (!settings) {
      settings = await StoreSettings.create(validatedData);
    } else {
      settings = await StoreSettings.findByIdAndUpdate(
        settings._id,
        validatedData,
        { new: true, runValidators: true },
      );
    }

    return toPlainObject(settings);
  } catch (error) {
    handleServerError(error, 'Failed to update store settings');
  }
}
