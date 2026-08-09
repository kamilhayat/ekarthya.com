'use server';

import connectToDatabase from '@/server/mongoose';
import User from '@/server/models/user.model';
import { auth } from '@/auth';
import { toPlainObject, handleServerError, AppError, StatusCodes } from '@/lib/actionHelpers';

export async function getUserAddresses() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const user = await User.findById(userId).select('addresses');
    if (!user) {
      return { data: [] };
    }

    const formattedAddresses = (user.addresses || []).map((addr: any) => ({
      id: addr._id.toString(),
      label: addr.label,
      name: addr.name,
      phone: addr.phone,
      email: addr.email || '',
      address: addr.address,
      pincode: addr.pincode || '',
      state: addr.state || '',
    }));

    return { data: formattedAddresses };
  } catch (error) {
    handleServerError(error, 'Failed to fetch addresses');
  }
}

export async function addUserAddress(addressData: {
  label: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  email?: string;
  address: string;
  pincode?: string;
  state?: string;
}) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      throw new AppError('Please sign in to save addresses', StatusCodes.UNAUTHORIZED);
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    user.addresses.push(addressData as any);
    await user.save();

    const newAddress = user.addresses[user.addresses.length - 1];

    return {
      success: true,
      data: {
        id: newAddress._id.toString(),
        label: newAddress.label,
        name: newAddress.name,
        phone: newAddress.phone,
        email: newAddress.email || '',
        address: newAddress.address,
        pincode: newAddress.pincode || '',
        state: newAddress.state || '',
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to add address');
  }
}

export async function updateUserAddress(
  addressId: string,
  addressData: {
    label: 'Home' | 'Work' | 'Other';
    name: string;
    phone: string;
    email?: string;
    address: string;
    pincode?: string;
    state?: string;
  },
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      throw new AppError('Please sign in to update address', StatusCodes.UNAUTHORIZED);
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    const targetIndex = user.addresses.findIndex(
      (addr: any) => addr._id.toString() === addressId,
    );

    if (targetIndex === -1) {
      throw new AppError('Address not found', StatusCodes.NOT_FOUND);
    }

    user.addresses[targetIndex] = {
      ...user.addresses[targetIndex],
      ...addressData,
    } as any;

    await user.save();
    const updated = user.addresses[targetIndex];

    return {
      success: true,
      data: {
        id: updated._id.toString(),
        label: updated.label,
        name: updated.name,
        phone: updated.phone,
        email: updated.email || '',
        address: updated.address,
        pincode: updated.pincode || '',
        state: updated.state || '',
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to update address');
  }
}

export async function removeUserAddress(addressId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      throw new AppError('Please sign in to delete address', StatusCodes.UNAUTHORIZED);
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    user.addresses = user.addresses.filter(
      (addr: any) => addr._id.toString() !== addressId,
    ) as any;

    await user.save();
    return { success: true };
  } catch (error) {
    handleServerError(error, 'Failed to remove address');
  }
}
