import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStoreSettings extends Document {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currencySymbol: string;
  freeShippingMinAmount: number;
  standardShippingFee: number;
  announcementText?: string;
  isAnnouncementActive: boolean;
  maintenanceMode: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const storeSettingsSchema = new Schema<IStoreSettings>(
  {
    storeName: {
      type: String,
      default: 'Blossom & DIY Craft Co',
      required: true,
      trim: true,
    },
    supportEmail: {
      type: String,
      default: 'support@blossomcraft.com',
      required: true,
      trim: true,
    },
    supportPhone: {
      type: String,
      default: '+91 98765 43210',
      required: true,
      trim: true,
    },
    currencySymbol: {
      type: String,
      default: '₹',
      required: true,
    },
    freeShippingMinAmount: {
      type: Number,
      default: 999,
    },
    standardShippingFee: {
      type: Number,
      default: 99,
    },
    announcementText: {
      type: String,
      default: '🌸 Fresh Handmade Floral Bouquets Delivered Across India! Free Delivery on ₹999+',
    },
    isAnnouncementActive: {
      type: Boolean,
      default: true,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const StoreSettings: Model<IStoreSettings> =
  mongoose.models.StoreSettings ||
  mongoose.model<IStoreSettings>('StoreSettings', storeSettingsSchema);

export default StoreSettings;
