'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Phone,
  Calendar,
  Banknote,
  CreditCard,
  Package,
  Truck,
  Loader2,
  Check,
} from 'lucide-react';
import { useOrder } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/utils';
import {
  ORDER_STATUS_TONE,
  ORDER_TRACKING_STEPS,
  getOrderStepIndex,
} from '@/constants/orders';

export default function MyOrderDetailClient({ orderId }: { orderId: string }) {
  const { data: order, isLoading, isError } = useOrder(orderId);

  if (isLoading) {
    return (
      <div className='py-20 flex flex-col items-center gap-3 text-gray-500'>
        <Loader2 className='w-8 h-8 animate-spin text-primary-500' />
        <p className='text-xs font-semibold'>Loading order details...</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className='py-20 text-center space-y-4'>
        <p className='text-sm font-semibold text-gray-600'>Order not found.</p>
        <Link
          href='/account/my-orders'
          className='inline-flex items-center gap-2 text-sm font-bold text-primary-600 hover:underline'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const currentStep = getOrderStepIndex(order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <div className='space-y-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div className='space-y-2'>
          <Link
            href='/account/my-orders'
            className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-600 transition-colors'
          >
            <ArrowLeft className='w-4 h-4' />
            Back to My Orders
          </Link>
          <div className='flex items-center gap-3'>
            <div className='w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0'>
              <ShoppingBag className='w-5 h-5 text-primary-600' />
            </div>
            <div>
              <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
                Order #{order.orderNumber}
              </h1>
              <p className='text-xs text-gray-500 font-medium'>
                Placed on{' '}
                {new Date(order.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center self-start px-3 py-1.5 rounded-full text-xs font-bold border ${
            ORDER_STATUS_TONE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className='rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-xs'>
        <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-5'>
          Order Tracking
        </p>

        {isCancelled ? (
          <div className='rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700'>
            This order was cancelled.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-5 gap-4'>
            {ORDER_TRACKING_STEPS.map((step, index) => {
              const isComplete = index <= currentStep;
              const isCurrent = index === currentStep;

              return (
                <div key={step} className='flex sm:flex-col sm:items-center gap-3 sm:gap-2'>
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 ${
                      isComplete
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'bg-white border-gray-200 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-primary-100' : ''}`}
                  >
                    {isComplete ? (
                      <Check className='w-4 h-4' />
                    ) : (
                      <span className='text-xs font-bold'>{index + 1}</span>
                    )}
                  </div>
                  <p
                    className={`text-xs font-bold leading-tight ${
                      isComplete ? 'text-primary-700' : 'text-gray-400'
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
        <div className='lg:col-span-2 space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
                Delivery Address
              </p>
              <div className='space-y-1.5 text-sm text-gray-700'>
                <p className='font-bold text-gray-900 flex items-center gap-2'>
                  <MapPin className='w-4 h-4 text-primary-500' />
                  {order.shippingAddress.label}
                </p>
                <p className='font-semibold text-gray-900'>{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.address}</p>
                {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                  <p className='text-gray-500'>
                    {[order.shippingAddress.pincode, order.shippingAddress.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                <p className='text-gray-600 flex items-center gap-2 pt-1'>
                  <Phone className='w-4 h-4 text-gray-400' />
                  {order.shippingAddress.phone}
                </p>
                {order.deliveryDate && (
                  <p className='text-gray-600 flex items-center gap-2'>
                    <Calendar className='w-4 h-4 text-gray-400' />
                    Preferred: {order.deliveryDate}
                  </p>
                )}
              </div>
            </div>

            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
                Payment
              </p>
              <div className='flex items-center gap-2 text-sm font-bold text-gray-900'>
                {order.paymentMethod === 'cod' ? (
                  <Banknote className='w-4 h-4 text-emerald-600' />
                ) : (
                  <CreditCard className='w-4 h-4 text-emerald-600' />
                )}
                {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'}
              </div>
              <div className='flex items-center gap-2'>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                    order.paymentStatus === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : order.paymentStatus === 'failed'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>
              {order.paymentMethod === 'cod' && order.paymentStatus === 'pending' && (
                <p className='text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2'>
                  Pay in cash when your order arrives.
                </p>
              )}
              {order.paymentMethod === 'online' && order.razorpayPaymentId && (
                <p className='text-[11px] font-mono text-gray-500 bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1.5 truncate'>
                  Payment ID: {order.razorpayPaymentId}
                </p>
              )}
            </div>
          </div>

          <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-xs'>
            <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
              Items ({itemCount})
            </p>
            <div className='space-y-2'>
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className='flex items-center gap-3 p-3 rounded-2xl border border-gray-100 bg-gray-50/40'
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className='w-14 h-14 rounded-xl object-cover border border-gray-100 shrink-0'
                    />
                  ) : (
                    <div className='w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center shrink-0'>
                      <Package className='w-5 h-5 text-primary-400' />
                    </div>
                  )}
                  <div className='flex-1 min-w-0'>
                    <p className='font-bold text-sm text-gray-900 truncate'>{item.name}</p>
                    <p className='text-xs text-gray-500'>
                      Qty {item.quantity}
                    </p>
                    {item.giftNote && (
                      <p className='text-xs text-gray-500 italic truncate'>
                        Gift note: {item.giftNote}
                      </p>
                    )}
                  </div>
                  <p className='text-sm font-bold text-primary-700 shrink-0'>
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-2 text-sm shadow-xs h-fit'>
          <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3'>
            Order Summary
          </p>
          <div className='flex justify-between text-gray-600'>
            <span>Subtotal</span>
            <span className='font-semibold'>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className='flex justify-between text-emerald-700'>
              <span>Discount {order.discountCode ? `(${order.discountCode})` : ''}</span>
              <span className='font-semibold'>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className='flex justify-between text-gray-600'>
            <span className='flex items-center gap-1.5'>
              <Truck className='w-4 h-4' /> Shipping
            </span>
            <span className='font-semibold'>{formatCurrency(order.shippingFee)}</span>
          </div>
          <div className='flex justify-between pt-2 border-t border-gray-100 text-base font-bold text-primary-700'>
            <span>Total</span>
            <span>{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
