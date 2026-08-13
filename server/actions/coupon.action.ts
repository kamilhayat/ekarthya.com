'use server';

import connectToDatabase from '@/server/mongoose';
import Coupon from '@/server/models/coupon.model';
import { couponSchema, CouponFormData } from '@/server/schemas/coupon.schema';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';
import { PaginatedResponse } from '@/types/pagination';

export interface CouponFilterParams extends CommonFilterParams {
  discountType?: string;
  isActive?: string | boolean;
}

export async function createCoupon(rawCouponData: CouponFormData) {
  try {
    await requireAdmin();
    const validatedData = couponSchema.parse(rawCouponData);
    await connectToDatabase();

    const existingCoupon = await Coupon.findOne({
      code: validatedData.code.toUpperCase(),
    });

    if (existingCoupon) {
      throw new AppError('Coupon code already exists', StatusCodes.CONFLICT);
    }

    const newCoupon = await Coupon.create({
      ...validatedData,
      code: validatedData.code.toUpperCase(),
      expiryDate: validatedData.expiryDate ? new Date(validatedData.expiryDate) : undefined,
    });

    return toPlainObject(newCoupon);
  } catch (error) {
    handleServerError(error, 'Failed to create coupon');
  }
}

export async function getAllCoupons(
  filters?: CouponFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, ['code']);

    if (filters?.discountType && filters.discountType !== 'all') {
      query.discountType = filters.discountType;
    }

    const totalCount = await Coupon.countDocuments(query);
    const coupons = await Coupon.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: toPlainObject(coupons),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch coupons');
  }
}

export async function getCouponById(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const coupon = await Coupon.findById(id);
    if (!coupon) {
      throw new AppError('Coupon not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(coupon);
  } catch (error) {
    handleServerError(error, 'Failed to fetch coupon details');
  }
}

export async function updateCoupon(
  id: string,
  rawCouponData: Partial<CouponFormData>,
) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const updateData: any = { ...rawCouponData };
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
    }
    if (updateData.expiryDate) {
      updateData.expiryDate = new Date(updateData.expiryDate);
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedCoupon) {
      throw new AppError('Coupon not found', StatusCodes.NOT_FOUND);
    }

    return toPlainObject(updatedCoupon);
  } catch (error) {
    handleServerError(error, 'Failed to update coupon');
  }
}

export async function validateCouponByCode(code: string, orderAmount: number = 0) {
  try {
    await connectToDatabase();

    const codeUpper = code.trim().toUpperCase();
    const coupon = await Coupon.findOne({
      code: codeUpper,
      isActive: true,
    });

    if (!coupon) {
      throw new AppError('Invalid or expired promo code', StatusCodes.NOT_FOUND);
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      throw new AppError('This promo code has expired', StatusCodes.BAD_REQUEST);
    }

    if (coupon.minOrderAmount && orderAmount < coupon.minOrderAmount) {
      throw new AppError(
        `Minimum order amount to use this coupon is ₹${coupon.minOrderAmount}`,
        StatusCodes.BAD_REQUEST,
      );
    }

    if (
      coupon.usageLimit !== undefined &&
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      throw new AppError('This coupon usage limit has been reached', StatusCodes.BAD_REQUEST);
    }

    return {
      success: true,
      data: toPlainObject(coupon),
    };
  } catch (error) {
    handleServerError(error, 'Failed to validate coupon');
  }
}

export async function deleteCoupon(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deletedCoupon = await Coupon.findByIdAndDelete(id);
    if (!deletedCoupon) {
      throw new AppError('Coupon not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(deletedCoupon);
  } catch (error) {
    handleServerError(error, 'Failed to delete coupon');
  }
}
