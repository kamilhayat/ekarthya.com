'use server';

import connectToDatabase from '@/server/mongoose';
import Wishlist from '@/server/models/wishlist.model';
import Product from '@/server/models/product.model';
import { auth } from '@/auth';
import { toPlainObject, handleServerError, AppError, StatusCodes } from '@/lib/actionHelpers';

export async function getUserWishlist() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const wishlist = await Wishlist.findOne({ user: userId }).populate({
      path: 'products',
      model: Product,
      populate: {
        path: 'category',
        select: 'name slug',
      },
    });

    if (!wishlist) {
      return { data: [] };
    }

    return { data: toPlainObject(wishlist.products) };
  } catch (error) {
    handleServerError(error, 'Failed to fetch wishlist');
  }
}

export async function toggleWishlistItem(productId: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      throw new AppError('Please sign in to save items to wishlist', StatusCodes.UNAUTHORIZED);
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: userId,
        products: [productId],
      });
      return { isWishlisted: true, message: 'Added to wishlist' };
    }

    const exists = wishlist.products.some(
      (id) => id.toString() === productId,
    );

    if (exists) {
      wishlist.products = wishlist.products.filter(
        (id) => id.toString() !== productId,
      );
      await wishlist.save();
      return { isWishlisted: false, message: 'Removed from wishlist' };
    } else {
      wishlist.products.push(productId as any);
      await wishlist.save();
      return { isWishlisted: true, message: 'Added to wishlist' };
    }
  } catch (error) {
    handleServerError(error, 'Failed to update wishlist');
  }
}
