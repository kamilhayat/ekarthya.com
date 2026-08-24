'use server';

import connectToDatabase from '@/server/mongoose';
import Payment, { IPayment, PaymentMethod, PaymentStatus, PaymentGateway } from '@/server/models/payment.model';
import Order from '@/server/models/order.model';
import User from '@/server/models/user.model';
import { requireAdmin } from '@/lib/requireAdmin';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import { PaginatedResponse } from '@/types/pagination';
import {
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentGateway: PaymentGateway;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  failureReason?: string;
  adminNotes?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentKPIs {
  totalCollected: number;
  onlineVolume: number;
  onlineCount: number;
  pendingCodAmount: number;
  pendingCodCount: number;
  failedCount: number;
}

export interface AdminPaymentsResponse {
  data: PaymentRecord[];
  kpis: PaymentKPIs;
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
}

function formatPayment(doc: any): PaymentRecord {
  return {
    id: doc._id?.toString?.() || doc.id,
    orderId: doc.order?.toString?.() || doc.order,
    orderNumber: doc.orderNumber,
    userId: doc.user?.toString?.() || doc.user,
    customerName: doc.customerName || 'Customer',
    customerEmail: doc.customerEmail || '',
    customerPhone: doc.customerPhone || '',
    amount: doc.amount || 0,
    currency: doc.currency || 'INR',
    paymentMethod: doc.paymentMethod || 'cod',
    paymentGateway: doc.paymentGateway || (doc.paymentMethod === 'online' ? 'razorpay' : 'cash'),
    paymentStatus: doc.paymentStatus || 'pending',
    razorpayOrderId: doc.razorpayOrderId || undefined,
    razorpayPaymentId: doc.razorpayPaymentId || undefined,
    razorpaySignature: doc.razorpaySignature || undefined,
    failureReason: doc.failureReason || undefined,
    adminNotes: doc.adminNotes || undefined,
    paidAt: doc.paidAt ? new Date(doc.paidAt).toISOString() : undefined,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * Creates or updates a Payment record for an Order.
 */
export async function recordPaymentForOrder(params: {
  orderId: string;
  userId: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  failureReason?: string;
  adminNotes?: string;
}) {
  try {
    await connectToDatabase();

    const isOnline = params.paymentMethod === 'online';
    const status: PaymentStatus =
      params.paymentStatus || (isOnline ? 'paid' : 'pending');

    const paymentDoc = await Payment.findOneAndUpdate(
      { order: params.orderId },
      {
        order: params.orderId,
        user: params.userId,
        orderNumber: params.orderNumber,
        customerName: params.customerName,
        customerEmail: params.customerEmail || '',
        customerPhone: params.customerPhone || '',
        amount: params.amount,
        currency: 'INR',
        paymentMethod: params.paymentMethod,
        paymentGateway: isOnline ? 'razorpay' : 'cash',
        paymentStatus: status,
        razorpayOrderId: params.razorpayOrderId || '',
        razorpayPaymentId: params.razorpayPaymentId || '',
        razorpaySignature: params.razorpaySignature || '',
        failureReason: params.failureReason || '',
        adminNotes: params.adminNotes || '',
        paidAt: status === 'paid' ? new Date() : undefined,
      },
      { upsert: true, new: true },
    );

    return formatPayment(paymentDoc);
  } catch (error) {
    console.error('[Payment] Error recording payment:', error);
    // Silent fail so order creation does not break if ledger encounters an issue
    return null;
  }
}

/**
 * Backfills any existing orders into the Payment collection if not yet present.
 */
async function syncMissingOrderPayments() {
  try {
    const existingOrders = await Order.find({ isSystemGenerated: { $ne: true } })
      .populate('user', 'name email phone')
      .lean();

    for (const order of existingOrders) {
      const orderIdStr = order._id.toString();
      const existingPayment = await Payment.findOne({ order: orderIdStr });

      if (!existingPayment) {
        const userObj = order.user as any;
        const isOnline = order.paymentMethod === 'online';

        await Payment.create({
          order: order._id,
          user: order.user?._id || order.user,
          orderNumber: order.orderNumber,
          customerName: order.shippingAddress?.name || userObj?.name || 'Customer',
          customerEmail: order.shippingAddress?.email || userObj?.email || '',
          customerPhone: order.shippingAddress?.phone || userObj?.phone || '',
          amount: order.totalAmount || 0,
          currency: 'INR',
          paymentMethod: order.paymentMethod || 'cod',
          paymentGateway: isOnline ? 'razorpay' : 'cash',
          paymentStatus: order.paymentStatus || (isOnline ? 'paid' : 'pending'),
          razorpayOrderId: order.razorpayOrderId || '',
          razorpayPaymentId: order.razorpayPaymentId || '',
          razorpaySignature: order.razorpaySignature || '',
          paidAt: order.paymentStatus === 'paid' ? order.createdAt : undefined,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
        });
      }
    }
  } catch (err) {
    console.error('[Payment] Error syncing missing order payments:', err);
  }
}

export async function getAdminPayments(filters?: {
  search?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  dateRange?: string;
  page?: number;
  limit?: number;
}): Promise<AdminPaymentsResponse | undefined> {
  try {
    await requireAdmin();
    await connectToDatabase();

    // Auto-sync any existing orders into Payment ledger
    await syncMissingOrderPayments();

    const { query, page, limit, skip } = buildMongoQuery(filters, ['orderNumber', 'customerName']);

    if (filters?.search && filters.search.trim()) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { orderNumber: searchRegex },
        { customerName: searchRegex },
        { customerEmail: searchRegex },
        { customerPhone: searchRegex },
        { razorpayPaymentId: searchRegex },
        { razorpayOrderId: searchRegex },
      ];
    }

    if (filters?.paymentMethod && filters.paymentMethod !== 'all') {
      query.paymentMethod = filters.paymentMethod;
    }

    if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
      query.paymentStatus = filters.paymentStatus;
    }

    const totalCount = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Calculate live KPI metrics across all payments
    const allPayments = await Payment.find({}).select('amount paymentMethod paymentStatus').lean();

    const kpis: PaymentKPIs = {
      totalCollected: 0,
      onlineVolume: 0,
      onlineCount: 0,
      pendingCodAmount: 0,
      pendingCodCount: 0,
      failedCount: 0,
    };

    for (const p of allPayments) {
      if (p.paymentStatus === 'paid') {
        kpis.totalCollected += p.amount || 0;
        if (p.paymentMethod === 'online') {
          kpis.onlineVolume += p.amount || 0;
          kpis.onlineCount += 1;
        }
      }
      if (p.paymentMethod === 'cod' && p.paymentStatus === 'pending') {
        kpis.pendingCodAmount += p.amount || 0;
        kpis.pendingCodCount += 1;
      }
      if (p.paymentStatus === 'failed') {
        kpis.failedCount += 1;
      }
    }

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: payments.map(formatPayment),
      kpis,
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch payment records');
  }
}

export async function updateAdminPaymentStatus(
  paymentId: string,
  paymentStatus: PaymentStatus,
  adminNotes?: string,
) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new AppError('Payment record not found', StatusCodes.NOT_FOUND);
    }

    payment.paymentStatus = paymentStatus;
    if (adminNotes !== undefined) {
      payment.adminNotes = adminNotes;
    }
    if (paymentStatus === 'paid' && !payment.paidAt) {
      payment.paidAt = new Date();
    }

    await payment.save();

    // Sync status with associated Order
    if (payment.order) {
      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus,
      });
    }

    return {
      success: true,
      data: formatPayment(payment),
      message: `Payment status updated to ${paymentStatus.toUpperCase()}`,
    };
  } catch (error) {
    handleServerError(error, 'Failed to update payment status');
  }
}
