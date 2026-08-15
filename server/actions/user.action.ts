'use server';

import connectToDatabase from '@/server/mongoose';
import User, { UserRole } from '@/server/models/user.model';
import { addressSchema, AddressFormData } from '@/server/schemas';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';
import { PaginatedResponse } from '@/types/pagination';
import bcrypt from 'bcryptjs';

export interface UserFilterParams extends CommonFilterParams {
  role?: string;
}

export async function createUser(userData: {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role?: UserRole;
  turnstileToken?: string;
}) {
  try {
    if (userData.turnstileToken) {
      const { verifyTurnstileToken } = await import('@/lib/turnstile');
      await verifyTurnstileToken(userData.turnstileToken);
    }

    await connectToDatabase();

    const emailLower = userData.email.toLowerCase();
    const existingUser = await User.findOne({ email: emailLower });
    if (existingUser) {
      throw new AppError(
        'User already exists with this email address',
        StatusCodes.CONFLICT,
      );
    }

    let hashedPassword = undefined;
    if (userData.password) {
      const salt = await bcrypt.genSalt(12);
      hashedPassword = await bcrypt.hash(userData.password, salt);
    }

    const newUser = await User.create({
      name: userData.name,
      email: emailLower,
      password: hashedPassword,
      phone: userData.phone,
      role: userData.role || 'customer',
      addresses: [],
    });

    const userObj = newUser.toObject();
    delete userObj.password;

    return toPlainObject(userObj);
  } catch (error) {
    handleServerError(error, 'Failed to create user');
  }
}

export async function signInUser(loginData: {
  email: string;
  password?: string;
}) {
  try {
    await connectToDatabase();
    const emailLower = loginData.email.toLowerCase();
    const user = await User.findOne({ email: emailLower }).select('+password');

    if (!user || !user.password) {
      throw new AppError('Invalid email or password', StatusCodes.UNAUTHORIZED);
    }

    if (loginData.password) {
      const isMatch = await bcrypt.compare(loginData.password, user.password);
      if (!isMatch) {
        throw new AppError(
          'Invalid email or password',
          StatusCodes.UNAUTHORIZED,
        );
      }
    }

    const userObj = user.toObject();
    delete userObj.password;

    return toPlainObject(userObj);
  } catch (error) {
    handleServerError(error, 'Failed to sign in');
  }
}

export async function getUserByEmail(email: string) {
  try {
    await connectToDatabase();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return null;
    return toPlainObject(user);
  } catch (error) {
    handleServerError(error, 'Failed to fetch user');
  }
}

export async function getAllUsers(
  filters?: UserFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, [
      'name',
      'email',
    ]);

    // Exclude dummy review seed accounts from admin user management table
    query.isSystemGenerated = { $ne: true };

    const totalCount = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: toPlainObject(users),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch users');
  }
}

export async function updateUserRole(userId: string, newRole: UserRole) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true },
    );
    if (!updatedUser) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(updatedUser);
  } catch (error) {
    handleServerError(error, 'Failed to update user role');
  }
}

export async function deleteUser(userId: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(deletedUser);
  } catch (error) {
    handleServerError(error, 'Failed to delete user');
  }
}

export async function changeUserPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
) {
  try {
    await connectToDatabase();

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    if (!user.password) {
      throw new AppError(
        'Password change is not available for OAuth accounts',
        StatusCodes.BAD_REQUEST,
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', StatusCodes.UNAUTHORIZED);
    }

    if (newPassword.length < 8) {
      throw new AppError('New password must be at least 8 characters', StatusCodes.BAD_REQUEST);
    }

    const salt = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(user._id, { password: hashed });

    return { success: true, message: 'Password updated successfully' };
  } catch (error) {
    handleServerError(error, 'Failed to change password');
  }
}

export async function updateUserProfileImage(email: string, imageUrl: string) {
  try {
    await connectToDatabase();

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    // Delete existing old profile image from R2 if present
    if (user.image && user.image !== imageUrl) {
      try {
        const { deleteFromR2 } = await import('@/r2-storage/actions');
        await deleteFromR2(user.image);
      } catch (deleteErr) {
        console.warn('Failed to delete old profile image from R2:', deleteErr);
      }
    }

    user.image = imageUrl;
    await user.save();

    return toPlainObject(user);
  } catch (error) {
    handleServerError(error, 'Failed to update profile image');
  }
}

