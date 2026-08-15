'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  User,
  Phone,
  Mail,
  Calendar,
  Banknote,
  CreditCard,
  Package,
  Truck,
  Loader2,
  MessageSquare,
  Gift,
} from 'lucide-react';
import Select from '@/components/ui/select';
import { useOrder, useUpdateOrderStatus } from '@/hooks/useOrders';
import { OrderStatus } from '@/server/models/order.model';
import { formatCurrency } from '@/lib/utils';
import {
  ORDER_STATUS_OPTIONS,
  ORDER_STATUS_TONE,
} from '@/constants/orders';

export default function AdminOrderDetailClient({ orderId }: { orderId: string }) {
  const { data: order, isLoading, isError } = useOrder(orderId);
  const updateStatusMutation = useUpdateOrderStatus();

  const handleStatusChange = (status: string) => {
    updateStatusMutation.mutate({
      id: orderId,
      status: status as OrderStatus,
    });
  };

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
          href='/admin/orders'
          className='inline-flex items-center gap-2 text-sm font-bold text-primary-600 hover:underline'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to Orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className='space-y-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div className='space-y-2'>
          <Link
            href='/admin/orders'
            className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-600 transition-colors'
          >
            <ArrowLeft className='w-4 h-4' />
            Back to Orders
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
          className={`inline-flex items-center self-start px-3 py-1.5 rounded-full text-xs font-bold border ${ORDER_STATUS_TONE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
            }`}
        >
          {order.status}
        </span>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
        <div className='lg:col-span-2 space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
                Customer
              </p>
              <div className='space-y-2 text-sm'>
                <p className='font-bold text-gray-900 flex items-center gap-2'>
                  <User className='w-4 h-4 text-gray-400' />
                  {order.customer?.name || order.shippingAddress.name}
                </p>
                {order.customer?.email && (
                  <p className='text-gray-600 flex items-center gap-2'>
                    <Mail className='w-4 h-4 text-gray-400' />
                    {order.customer.email}
                  </p>
                )}
                <p className='text-gray-600 flex items-center gap-2'>
                  <Phone className='w-4 h-4 text-gray-400' />
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>

            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
                Delivery Address
              </p>
              <div className='space-y-1.5 text-sm text-gray-700'>
                <p className='font-bold text-gray-900 flex items-center gap-2'>
                  <MapPin className='w-4 h-4 text-primary-500' />
                  {order.shippingAddress.label}
                </p>
                <p>{order.shippingAddress.address}</p>
                {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                  <p className='text-gray-500'>
                    {[order.shippingAddress.pincode, order.shippingAddress.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                {order.deliveryDate && (
                  <p className='text-gray-600 flex items-center gap-2 pt-1'>
                    <Calendar className='w-4 h-4 text-gray-400' />
                    Preferred: {order.deliveryDate}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-xs'>
            <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
              Order Items ({itemCount})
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
                      Qty {item.quantity} · Ribbon: {item.ribbon}
                    </p>
                    {item.giftNote && (
                      <p className='text-xs text-gray-500 italic truncate'>
                        Note: {item.giftNote}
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

        <div className='space-y-4'>
          <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-xs'>
            <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
              Update Status
            </p>
            <Select
              value={order.status}
              options={ORDER_STATUS_OPTIONS}
              onChange={handleStatusChange}
            />
          </div>

          <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
            <p className='text-[11px] font-bold uppercase tracking-wider text-gray-500'>
              Payment
            </p>
            <div className='flex items-center gap-2 text-sm font-bold text-gray-900'>
              {order.paymentMethod === 'cod' ? (
                <Banknote className='w-4 h-4 text-emerald-600' />
              ) : (
                <CreditCard className='w-4 h-4 text-blue-600' />
              )}
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}
            </div>
            <p className='text-xs text-gray-500 capitalize'>{order.paymentStatus}</p>
          </div>

          <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-2 text-sm shadow-xs'>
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
            {order.giftWrap && (
              <div className='flex justify-between items-center text-primary-700 bg-pink-50/80 p-2.5 rounded-xl border border-pink-200'>
                <span className='flex items-center gap-1.5 font-bold text-xs'>
                  <Gift className='w-4 h-4 text-primary-500' /> Luxury Gift Wrapping
                </span>
                <span className='font-bold text-xs'>+{formatCurrency(order.giftWrapFee || 25)}</span>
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

          {order.customNote && (
            <div className='rounded-2xl border border-primary-100 bg-primary-50/40 p-5 space-y-2 shadow-xs'>
              <p className='text-[11px] font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5'>
                <MessageSquare className='w-4 h-4' /> Customer Order Note
              </p>
              <p className='text-xs sm:text-sm text-gray-700 leading-relaxed italic bg-white p-3 rounded-xl border border-primary-100'>
                &ldquo;{order.customNote}&rdquo;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
