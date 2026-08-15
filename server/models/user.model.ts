import { Schema, model, models, Document, Model } from 'mongoose';
import { UserRole } from '@/types/user';

export type { UserRole };
export type AddressLabel = 'Home' | 'Work' | 'Other';

export interface IAddress {
  _id?: string;
  label: AddressLabel;
  name: string;
  phone: string;
  email?: string;
  address: string;
  pincode?: string;
  state?: string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  phone?: string;
  image?: string;
  role: UserRole;
  isSystemGenerated?: boolean;
  addresses: IAddress[];
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>({
  label: {
    type: String,
    enum: ['Home', 'Work', 'Other'],
    default: 'Home',
  },
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  email: {
    type: String,
  },
  address: {
    type: String,
    required: true,
  },
  pincode: {
    type: String,
  },
  state: {
    type: String,
  },
});

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    phone: {
      type: String,
    },
    image: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    isSystemGenerated: {
      type: Boolean,
      default: false,
    },
    addresses: [AddressSchema],
  },
  {
    timestamps: true,
  },
);

const User = (models?.User as Model<IUser>) || model<IUser>('User', UserSchema);

export default User;
