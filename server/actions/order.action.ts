'use server';

import connectToDatabase from '@/server/mongoose';
import Order from '@/server/models/order.model';
import Product from '@/server/models/product.model';
import Cart from '@/server/models/cart.model';
import Coupon from '@/server/models/coupon.model';
import User from '@/server/models/user.model';
import { AddressLabel } from '@/server/models/user.model';
import { auth } from '@/auth';
import { requireAdmin } from '@/lib/requireAdmin';
import { calculateCouponDiscount } from '@/lib/couponUtils';
import {
  createOrderSchema,
  guestCheckoutSchema,
  verifyOnlinePaymentSchema,
  verifyGuestOnlinePaymentSchema,
  CreateOrderData,
  GuestCheckoutData,
  VerifyOnlinePaymentData,
  VerifyGuestOnlinePaymentData,
  createAdminManualOrderSchema,
  CreateAdminManualOrderData,
} from '@/server/schemas/order.schema';
import { createRazorpayOrder, verifyRazorpaySignature } from '@/lib/razorpay';
import { OrderStatus } from '@/server/models/order.model';
import {
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import { PaginatedResponse } from '@/types/pagination';
import { generateTemporaryPassword } from '@/lib/generatePassword';
import {
  sendAccountCreatedEmail,
  sendOrderPlacedEmail,
} from '@/lib/email/orderEmails';
import { OrderPlacedEmailData } from '@/lib/email/templates';
import { recordPaymentForOrder } from '@/server/actions/payment.action';
import bcrypt from 'bcryptjs';

export interface OrderFilterParams extends CommonFilterParams {
  status?: string;
  paymentMethod?: string;
}

function generateOrderNumber() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 900 + 100);
  return `ORD-${timestamp}${random}`;
}

function formatShippingAddress(address: any) {
  if (!address) return null;
  return {
    label: address.label,
    name: address.name,
    phone: address.phone,
    email: address.email || '',
    address: address.address,
    pincode: address.pincode || '',
    state: address.state || '',
  };
}

function formatOrder(order: any) {
  const user =
    order.user && typeof order.user === 'object'
      ? {
          id: order.user._id?.toString?.() || order.user.id,
          name: order.user.name,
          email: order.user.email,
        }
      : undefined;

  return {
    id: order._id?.toString?.() || order.id,
    orderNumber: order.orderNumber,
    userId: user?.id || order.user?.toString?.() || order.user,
    customer: user,
    items: (order.items || []).map((item: any) => ({
      id: item.product?.toString?.() || item.product,
      productId: item.product?.toString?.() || item.product,
      name: item.name,
      price: item.price,
      image: item.image,
      giftNote: item.giftNote || '',
      quantity: item.quantity,
    })),
    shippingAddress: formatShippingAddress(order.shippingAddress),
    subtotal: order.subtotal,
    discountAmount: order.discountAmount || 0,
    discountCode: order.discountCode || '',
    shippingFee: order.shippingFee || 0,
    giftWrap: Boolean(order.giftWrap),
    giftWrapFee: order.giftWrapFee || 0,
    customNote: order.customNote || '',
    totalAmount: order.totalAmount,
    deliveryDate: order.deliveryDate || '',
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    razorpayOrderId: order.razorpayOrderId || '',
    razorpayPaymentId: order.razorpayPaymentId || '',
    razorpaySignature: order.razorpaySignature || '',
    status: order.status,
    createdAt:
      order.createdAt instanceof Date
        ? order.createdAt.toISOString()
        : order.createdAt,
    updatedAt:
      order.updatedAt instanceof Date
        ? order.updatedAt.toISOString()
        : order.updatedAt,
  };
}

function buildOrderEmailPayload(order: ReturnType<typeof formatOrder>): OrderPlacedEmailData {
  const shippingAddress = order.shippingAddress || {
    name: '',
    phone: '',
    address: '',
    pincode: '',
    state: '',
  };

  return {
    customerName: shippingAddress.name || order.customer?.name || 'Customer',
    orderNumber: order.orderNumber,
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    discountCode: order.discountCode,
    shippingFee: order.shippingFee,
    totalAmount: order.totalAmount,
    deliveryDate: order.deliveryDate,
    paymentMethod: order.paymentMethod,
    shippingAddress: {
      name: shippingAddress.name,
      phone: shippingAddress.phone,
      address: shippingAddress.address,
      pincode: shippingAddress.pincode,
      state: shippingAddress.state,
    },
  };
}

async function dispatchOrderEmails(
  to: string,
  order: ReturnType<typeof formatOrder>,
  accountEmail?: {
    customerName: string;
    temporaryPassword: string;
  },
) {
  const emailPayload = buildOrderEmailPayload(order);

  if (accountEmail) {
    await sendAccountCreatedEmail({
      to,
      customerName: accountEmail.customerName,
      email: to,
      temporaryPassword: accountEmail.temporaryPassword,
      orderNumber: order.orderNumber,
    });
  }

  await sendOrderPlacedEmail(to, emailPayload);
}

async function validateOrderPayload(parsed: CreateOrderData) {
  for (const item of parsed.items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isActive) {
      throw new AppError(
        `"${item.name}" is no longer available`,
        StatusCodes.BAD_REQUEST,
      );
    }
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for "${item.name}". Only ${product.stock} left.`,
        StatusCodes.BAD_REQUEST,
      );
    }
  }

  if (parsed.discountCode) {
    const coupon = await Coupon.findOne({
      code: parsed.discountCode.toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      throw new AppError('Invalid or expired promo code', StatusCodes.BAD_REQUEST);
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      throw new AppError('This promo code has expired', StatusCodes.BAD_REQUEST);
    }

    if (coupon.minOrderAmount && parsed.subtotal < coupon.minOrderAmount) {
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

    const expectedDiscount = calculateCouponDiscount(
      {
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscountAmount: coupon.maxDiscountAmount,
      },
      parsed.subtotal,
    );

    if (expectedDiscount !== parsed.discountAmount) {
      throw new AppError('Invalid discount amount for this coupon', StatusCodes.BAD_REQUEST);
    }
  }
}

async function persistOrder(
  userId: string,
  parsed: CreateOrderData,
  razorpayMeta?: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  },
) {
  const isOnline = parsed.paymentMethod === 'online';

  const order = await Order.create({
    user: userId,
    orderNumber: generateOrderNumber(),
    items: parsed.items.map((item) => ({
      product: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      giftNote: item.giftNote,
      quantity: item.quantity,
    })),
    shippingAddress: parsed.shippingAddress,
    subtotal: parsed.subtotal,
    discountAmount: parsed.discountAmount,
    discountCode: parsed.discountCode,
    shippingFee: parsed.shippingFee,
    giftWrap: parsed.giftWrap || false,
    giftWrapFee: parsed.giftWrapFee || 0,
    customNote: parsed.customNote || '',
    totalAmount: parsed.totalAmount,
    deliveryDate: parsed.deliveryDate,
    paymentMethod: parsed.paymentMethod,
    paymentStatus: isOnline ? 'paid' : 'pending',
    razorpayOrderId: razorpayMeta?.razorpayOrderId || '',
    razorpayPaymentId: razorpayMeta?.razorpayPaymentId || '',
    razorpaySignature: razorpayMeta?.razorpaySignature || '',
    status: 'Order Placed',
  });

  for (const item of parsed.items) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: -item.quantity },
    });
  }

  if (parsed.discountCode) {
    await Coupon.findOneAndUpdate(
      { code: parsed.discountCode.toUpperCase() },
      { $inc: { usedCount: 1 } },
    );
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { user: userId, items: [] },
    { upsert: true },
  );

  // Sync to dedicated Payment ledger
  await recordPaymentForOrder({
    orderId: order._id.toString(),
    userId,
    orderNumber: order.orderNumber,
    customerName: parsed.shippingAddress.name,
    customerEmail: parsed.shippingAddress.email,
    customerPhone: parsed.shippingAddress.phone,
    amount: parsed.totalAmount,
    paymentMethod: parsed.paymentMethod,
    paymentStatus: isOnline ? 'paid' : 'pending',
    razorpayOrderId: razorpayMeta?.razorpayOrderId,
    razorpayPaymentId: razorpayMeta?.razorpayPaymentId,
    razorpaySignature: razorpayMeta?.razorpaySignature,
  });

  return order;
}

export async function createOrder(data: CreateOrderData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new AppError('Please sign in to place an order', StatusCodes.UNAUTHORIZED);
    }

    const parsed = createOrderSchema.parse(data);
    const userId = (session.user as any).id;

    await connectToDatabase();
    await validateOrderPayload(parsed);

    const order = await persistOrder(userId, parsed);
    const formattedOrder = formatOrder(order.toObject());

    let recipientEmail =
      parsed.shippingAddress.email?.trim() ||
      session.user.email ||
      '';

    if (!recipientEmail) {
      const dbUser = await User.findById(userId).select('email').lean();
      recipientEmail = dbUser?.email || '';
    }

    if (recipientEmail) {
      await dispatchOrderEmails(recipientEmail, formattedOrder);
    }

    return {
      success: true,
      data: formattedOrder,
    };
  } catch (error) {
    handleServerError(error, 'Failed to place order');
  }
}

export async function initiateRazorpayPayment(data: CreateOrderData) {
  try {
    const parsed = createOrderSchema.parse(data);

    await connectToDatabase();
    await validateOrderPayload(parsed);

    const receipt = `rcpt_${Date.now().toString().slice(-8)}_${Math.floor(Math.random() * 900 + 100)}`;
    const rzpOrder = await createRazorpayOrder({
      amountInRupees: parsed.totalAmount,
      receipt,
      notes: {
        customerName: parsed.shippingAddress.name || '',
        customerPhone: parsed.shippingAddress.phone || '',
        customerEmail: parsed.shippingAddress.email || '',
      },
    });

    const keyId =process.env.RAZORPAY_KEY_ID;

    return {
      success: true,
      data: {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId,
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to initiate Razorpay payment');
  }
}

export async function verifyAndCreateOnlineOrder(data: VerifyOnlinePaymentData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new AppError('Please sign in to complete payment', StatusCodes.UNAUTHORIZED);
    }

    const parsed = verifyOnlinePaymentSchema.parse(data);
    const userId = (session.user as any).id;

    const isValidSignature = verifyRazorpaySignature({
      razorpayOrderId: parsed.razorpayOrderId,
      razorpayPaymentId: parsed.razorpayPaymentId,
      razorpaySignature: parsed.razorpaySignature,
    });

    if (!isValidSignature) {
      throw new AppError(
        'Payment signature verification failed. Please contact support.',
        StatusCodes.BAD_REQUEST,
      );
    }

    await connectToDatabase();
    await validateOrderPayload(parsed);

    const order = await persistOrder(userId, parsed, {
      razorpayOrderId: parsed.razorpayOrderId,
      razorpayPaymentId: parsed.razorpayPaymentId,
      razorpaySignature: parsed.razorpaySignature,
    });

    const formattedOrder = formatOrder(order.toObject());

    let recipientEmail =
      parsed.shippingAddress.email?.trim() ||
      session.user.email ||
      '';

    if (!recipientEmail) {
      const dbUser = await User.findById(userId).select('email').lean();
      recipientEmail = dbUser?.email || '';
    }

    if (recipientEmail) {
      await dispatchOrderEmails(recipientEmail, formattedOrder);
    }

    return {
      success: true,
      data: formattedOrder,
    };
  } catch (error) {
    handleServerError(error, 'Failed to verify and place online order');
  }
}

export async function verifyAndGuestCheckoutOnlineOrder(
  data: VerifyGuestOnlinePaymentData,
) {
  try {
    const session = await auth();
    if (session?.user) {
      throw new AppError(
        'You are already signed in. Please continue with your saved checkout.',
        StatusCodes.BAD_REQUEST,
      );
    }

    const parsed = verifyGuestOnlinePaymentSchema.parse(data);
    const emailLower = parsed.shippingAddress.email.toLowerCase().trim();

    const isValidSignature = verifyRazorpaySignature({
      razorpayOrderId: parsed.razorpayOrderId,
      razorpayPaymentId: parsed.razorpayPaymentId,
      razorpaySignature: parsed.razorpaySignature,
    });

    if (!isValidSignature) {
      throw new AppError(
        'Payment signature verification failed. Please contact support.',
        StatusCodes.BAD_REQUEST,
      );
    }

    await connectToDatabase();
    await validateOrderPayload(parsed);

    let targetUserId: string;
    let temporaryPassword = '';
    let isNewAccount = false;

    const existingUser = await User.findOne({ email: emailLower }).select('+password');
    if (existingUser) {
      targetUserId = existingUser._id.toString();
    } else {
      temporaryPassword = generateTemporaryPassword();
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(temporaryPassword, salt);

      const newUser = await User.create({
        name: parsed.shippingAddress.name,
        email: emailLower,
        password: hashedPassword,
        phone: parsed.shippingAddress.phone,
        role: 'customer',
        addresses: [
          {
            label: parsed.shippingAddress.label as AddressLabel,
            name: parsed.shippingAddress.name,
            phone: parsed.shippingAddress.phone,
            email: emailLower,
            address: parsed.shippingAddress.address,
            pincode: parsed.shippingAddress.pincode,
            state: parsed.shippingAddress.state,
          },
        ],
      });

      if (!newUser?._id) {
        throw new AppError('Failed to create user account', StatusCodes.INTERNAL_SERVER_ERROR);
      }

      targetUserId = newUser._id.toString();
      isNewAccount = true;
    }

    const order = await persistOrder(targetUserId, parsed, {
      razorpayOrderId: parsed.razorpayOrderId,
      razorpayPaymentId: parsed.razorpayPaymentId,
      razorpaySignature: parsed.razorpaySignature,
    });

    const formattedOrder = formatOrder(order.toObject());

    await dispatchOrderEmails(
      emailLower,
      formattedOrder,
      isNewAccount
        ? {
            customerName: parsed.shippingAddress.name,
            temporaryPassword,
          }
        : undefined,
    );

    return {
      success: true,
      data: {
        order: formattedOrder,
        isNewAccount,
        credentials: isNewAccount
          ? {
              email: emailLower,
              password: temporaryPassword,
            }
          : undefined,
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to complete online guest checkout');
  }
}

export async function guestCheckout(data: GuestCheckoutData) {
  try {
    const session = await auth();
    if (session?.user) {
      throw new AppError(
        'You are already signed in. Please continue with your saved checkout.',
        StatusCodes.BAD_REQUEST,
      );
    }

    const parsed = guestCheckoutSchema.parse(data);
    const emailLower = parsed.shippingAddress.email.toLowerCase().trim();

    await connectToDatabase();
    await validateOrderPayload(parsed);

    const existingUser = await User.findOne({ email: emailLower }).select('+password');
    if (existingUser) {
      if (!existingUser.password) {
        throw new AppError(
          'This email is linked to Google sign-in. Please sign in with Google to continue.',
          StatusCodes.CONFLICT,
        );
      }

      throw new AppError(
        'An account with this email already exists. Please sign in to place your order.',
        StatusCodes.CONFLICT,
      );
    }

    const temporaryPassword = generateTemporaryPassword();
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(temporaryPassword, salt);

    const newUser = await User.create({
      name: parsed.shippingAddress.name,
      email: emailLower,
      password: hashedPassword,
      phone: parsed.shippingAddress.phone,
      role: 'customer',
      addresses: [
        {
          label: parsed.shippingAddress.label as AddressLabel,
          name: parsed.shippingAddress.name,
          phone: parsed.shippingAddress.phone,
          email: emailLower,
          address: parsed.shippingAddress.address,
          pincode: parsed.shippingAddress.pincode,
          state: parsed.shippingAddress.state,
        },
      ],
    });

    if (!newUser?._id) {
      throw new AppError('Failed to create user account', StatusCodes.INTERNAL_SERVER_ERROR);
    }

    const order = await persistOrder(newUser._id.toString(), parsed);
    const formattedOrder = formatOrder(order.toObject());

    await dispatchOrderEmails(emailLower, formattedOrder, {
      customerName: parsed.shippingAddress.name,
      temporaryPassword,
    });

    return {
      success: true,
      data: {
        order: formattedOrder,
        isNewAccount: true,
        credentials: {
          email: emailLower,
          password: temporaryPassword,
        },
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to complete guest checkout');
  }
}

export async function getUserOrders() {
  try {
    const session = await auth();
    if (!session?.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    return {
      data: orders.map(formatOrder),
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch orders');
  }
}

export async function getOrderById(orderId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new AppError('Please sign in to view this order', StatusCodes.UNAUTHORIZED);
    }

    const userId = (session.user as any).id;
    const role = (session.user as any).role;
    await connectToDatabase();

    // Support both Mongo ObjectId (_id) and Order Number (e.g. ORD-123456)
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(orderId);
    const query = isObjectId ? { _id: orderId } : { orderNumber: orderId };

    const order = await Order.findOne(query)
      .populate('user', 'name email')
      .lean();
    if (!order) {
      throw new AppError('Order not found', StatusCodes.NOT_FOUND);
    }

    const orderUserId =
      (order.user as any)?._id?.toString?.() ||
      (order.user as any)?.id ||
      (order.user as any)?.toString?.();

    if (role !== 'admin' && orderUserId !== userId) {
      throw new AppError('You do not have access to this order', StatusCodes.FORBIDDEN);
    }

    return {
      data: formatOrder(order),
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch order');
  }
}

export async function getAllOrders(
  filters?: OrderFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, ['orderNumber']);

    if (filters?.search && filters.search.trim()) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { orderNumber: searchRegex },
        { 'shippingAddress.name': searchRegex },
        { 'shippingAddress.phone': searchRegex },
        { 'shippingAddress.email': searchRegex },
      ];
    }

    if (filters?.status && filters.status !== 'all') {
      query.status = filters.status;
    }

    if (filters?.paymentMethod && filters.paymentMethod !== 'all') {
      query.paymentMethod = filters.paymentMethod;
    }

    // Exclude dummy review seed orders from admin orders management table
    query.isSystemGenerated = { $ne: true };

    const totalCount = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: orders.map(formatOrder),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch orders');
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', StatusCodes.NOT_FOUND);
    }

    const previousStatus = order.status;
    order.status = status;

    if (status === 'Delivered' && order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }

    if (
      status === 'Cancelled' &&
      previousStatus !== 'Cancelled' &&
      previousStatus !== 'Delivered'
    ) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    await order.save();

    const populated = await Order.findById(orderId)
      .populate('user', 'name email')
      .lean();

    return {
      success: true,
      data: formatOrder(populated),
    };
  } catch (error) {
    handleServerError(error, 'Failed to update order status');
  }
}

export async function hasUserPurchasedProduct(productId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { purchased: false };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const order = await Order.findOne({
      user: userId,
      status: 'Delivered',
      'items.product': productId,
    }).lean();

    return { purchased: Boolean(order) };
  } catch (error) {
    handleServerError(error, 'Failed to verify purchase');
  }
}

export async function deleteOrder(orderId: string) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', StatusCodes.NOT_FOUND);
    }

    // Restore stock if the order wasn't already cancelled or delivered
    if (order.status !== 'Cancelled' && order.status !== 'Delivered') {
      for (const item of order.items) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity },
          });
        }
      }
    }

    await Order.findByIdAndDelete(orderId);

    return {
      success: true,
      message: `Order #${order.orderNumber} deleted successfully`,
      orderNumber: order.orderNumber,
    };
  } catch (error) {
    handleServerError(error, 'Failed to delete order');
  }
}

export async function getAdminPayments(filters?: {
  search?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateRange?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, ['orderNumber']);

    if (filters?.search && filters.search.trim()) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { orderNumber: searchRegex },
        { razorpayPaymentId: searchRegex },
        { razorpayOrderId: searchRegex },
        { 'shippingAddress.name': searchRegex },
        { 'shippingAddress.email': searchRegex },
        { 'shippingAddress.phone': searchRegex },
      ];
    }

    if (filters?.paymentMethod && filters.paymentMethod !== 'all') {
      query.paymentMethod = filters.paymentMethod;
    }

    if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
      query.paymentStatus = filters.paymentStatus;
    }

    query.isSystemGenerated = { $ne: true };

    const totalCount = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Calculate live KPI metrics across all real orders
    const allRealOrders = await Order.find({ isSystemGenerated: { $ne: true } })
      .select('totalAmount paymentMethod paymentStatus')
      .lean();

    const kpis = {
      totalCollected: 0,
      onlineVolume: 0,
      onlineCount: 0,
      pendingCodAmount: 0,
      pendingCodCount: 0,
      failedCount: 0,
    };

    for (const ord of allRealOrders) {
      if (ord.paymentStatus === 'paid') {
        kpis.totalCollected += ord.totalAmount || 0;
        if (ord.paymentMethod === 'online') {
          kpis.onlineVolume += ord.totalAmount || 0;
          kpis.onlineCount += 1;
        }
      }
      if (ord.paymentMethod === 'cod' && ord.paymentStatus === 'pending') {
        kpis.pendingCodAmount += ord.totalAmount || 0;
        kpis.pendingCodCount += 1;
      }
      if (ord.paymentStatus === 'failed') {
        kpis.failedCount += 1;
      }
    }

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: orders.map(formatOrder),
      kpis,
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch payments');
  }
}

export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: 'paid' | 'pending' | 'failed',
) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', StatusCodes.NOT_FOUND);
    }

    order.paymentStatus = paymentStatus;
    await order.save();

    const populated = await Order.findById(orderId)
      .populate('user', 'name email')
      .lean();

    return {
      success: true,
      data: formatOrder(populated),
    };
  } catch (error) {
    handleServerError(error, 'Failed to update payment status');
  }
}

export async function createAdminManualOrder(data: CreateAdminManualOrderData) {
  try {
    await requireAdmin();
    const parsed = createAdminManualOrderSchema.parse(data);

    await connectToDatabase();

    const user = await User.findById(parsed.userId);
    if (!user) {
      throw new AppError('Selected user does not exist in database', StatusCodes.NOT_FOUND);
    }

    const defaultAddress = user.addresses?.[0];
    const customerName = parsed.customerName || user.name || 'Customer';
    const customerEmail = parsed.customerEmail || user.email || '';
    const customerPhone = parsed.customerPhone || user.phone || defaultAddress?.phone || '';
    const shippingAddress = parsed.address || defaultAddress?.address || 'Direct Order Address';
    const pincode = parsed.pincode || defaultAddress?.pincode || '';
    const state = parsed.state || defaultAddress?.state || '';

    const order = await Order.create({
      user: user._id,
      orderNumber: generateOrderNumber(),
      items: parsed.items.map((item) => ({
        product: item.productId,
        name: item.name,
        price: item.price,
        image: item.image || '',
        giftNote: item.giftNote || '',
        quantity: item.quantity,
      })),
      shippingAddress: {
        label: defaultAddress?.label || 'Home',
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        address: shippingAddress,
        pincode,
        state,
      },
      subtotal: parsed.subtotal,
      discountAmount: parsed.discountAmount || 0,
      shippingFee: parsed.shippingFee || 0,
      customNote: parsed.customNote || 'Manual / Instagram Order',
      totalAmount: parsed.totalAmount,
      paymentMethod: parsed.paymentMethod,
      paymentStatus: parsed.paymentStatus,
      status: parsed.status,
    });

    const populated = await Order.findById(order._id)
      .populate('user', 'name email')
      .lean();

    return {
      success: true,
      data: formatOrder(populated),
    };
  } catch (error) {
    handleServerError(error, 'Failed to create manual order');
  }
}


