'use server';

import connectToDatabase from '@/server/mongoose';
import Cart, { ICartItem } from '@/server/models/cart.model';
import Product from '@/server/models/product.model';
import { auth } from '@/auth';
import { toPlainObject, handleServerError, AppError, StatusCodes } from '@/lib/actionHelpers';

export async function getUserCart() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return { data: [] };
    }

    const items = cart.items.map((item: any) => ({
      id: item.product ? item.product.toString() : item._id.toString(),
      name: item.name,
      price: item.price,
      image: item.image,
      ribbon: item.ribbon || 'Blush Pink',
      giftNote: item.giftNote || '',
      quantity: item.quantity,
    }));

    return { data: items };
  } catch (error) {
    handleServerError(error, 'Failed to fetch user cart');
  }
}

export async function syncUserCart(items: any[]) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return { success: false, message: 'Not logged in' };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const cartItems = items.map((item) => ({
      product: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      ribbon: item.ribbon || 'Blush Pink',
      giftNote: item.giftNote || '',
      quantity: item.quantity,
    }));

    await Cart.findOneAndUpdate(
      { user: userId },
      { user: userId, items: cartItems },
      { upsert: true, new: true },
    );

    return { success: true };
  } catch (error) {
    handleServerError(error, 'Failed to sync cart');
  }
}
