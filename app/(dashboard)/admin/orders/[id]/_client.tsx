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
    <div className='space-y-4 max-w-7xl mx-auto'>
      {/* Compact Top Header Bar */}
      <div className='flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-xs'>
        <div className='flex items-center gap-3'>
          <Link
            href='/admin/orders'  
            className='p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200/60 transition-colors'
            title='Back to Orders'
          >
            <ArrowLeft className='w-4 h-4' />
          </Link>
          <div>
            <div className='flex items-center gap-2'>
              <h1 className='font-serif text-xl sm:text-2xl font-bold text-gray-900 leading-none'>
                Order #{order.orderNumber}
              </h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${ORDER_STATUS_TONE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
                  }`}
              >
                {order.status}
              </span>
            </div>
            <p className='text-[11px] text-gray-500 font-medium mt-1'>
              Placed on {new Date(order.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        {/* Quick Status Updater */}
        <div className='flex items-center gap-2 w-full sm:w-auto'>
          <span className='text-xs font-bold text-gray-500 shrink-0 hidden sm:inline'>
            Status:
          </span>
          <div className='w-48'>
            <Select
              value={order.status}
              options={ORDER_STATUS_OPTIONS}
              onChange={handleStatusChange}
            />
          </div>
        </div>
      </div>

      {/* Main Content Grid: 2 Columns */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'>
        {/* Left Column (8 cols): Order Items & Customer Note */}
        <div className='lg:col-span-8 space-y-4'>
          {/* Order Items Section */}
          <div className='rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-xs space-y-4'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
              <p className='text-sm font-bold uppercase tracking-wider text-gray-800 flex items-center gap-2'>
                <Package className='w-4.5 h-4.5 text-primary-500' />
                <span>Ordered Items ({itemCount})</span>
              </p>
              {order.giftWrap && (
                <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-primary-700 border border-pink-200 text-xs font-bold'>
                  <Gift className='w-3.5 h-3.5 text-primary-500' /> Gift Wrapping Added
                </span>
              )}
            </div>

            <div className='divide-y divide-gray-100'>
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className='py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4'
                >
                  <div className='flex items-center gap-3.5 min-w-0'>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className='w-14 h-14 rounded-xl object-cover border border-gray-100 shrink-0 shadow-2xs'
                      />
                    ) : (
                      <div className='w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center shrink-0 text-primary-400'>
                        <Package className='w-6 h-6' />
                      </div>
                    )}
                    <div className='min-w-0 space-y-1'>
                      <p className='font-bold text-sm sm:text-base text-gray-900 truncate'>
                        {item.name}
                      </p>
                      <div className='flex items-center gap-2 text-xs text-gray-500 flex-wrap'>
                        <span className='font-semibold text-gray-800'>Qty: {item.quantity}</span>
                        {item.giftNote && (
                          <>
                            <span>•</span>
                            <span className='text-gray-600 italic truncate max-w-48'>
                              &ldquo;{item.giftNote}&rdquo;
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className='text-sm sm:text-base font-bold text-gray-900 shrink-0 font-mono'>
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Custom Note (if provided) */}
          {order.customNote && (
            <div className='rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5 space-y-2 shadow-xs'>
              <div className='flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-900'>
                <MessageSquare className='w-4.5 h-4.5 text-amber-600' />
                <span>Customer Greeting / Delivery Note</span>
              </div>
              <p className='text-sm text-gray-800 leading-relaxed italic bg-white/95 p-3.5 rounded-xl border border-amber-200/80 shadow-2xs'>
                &ldquo;{order.customNote}&rdquo;
              </p>
            </div>
          )}

          {/* Customer & Delivery Details side-by-side inside Left Column */}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            {/* Customer Contact */}
            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <p className='text-xs font-bold uppercase tracking-wider text-gray-400'>
                Customer Contact
              </p>
              <div className='space-y-2 text-sm'>
                <p className='font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base'>
                  <User className='w-4 h-4 text-gray-400' />
                  {order.customer?.name || order.shippingAddress.name}
                </p>
                {order.customer?.email && (
                  <p className='text-gray-600 flex items-center gap-2 text-xs sm:text-sm'>
                    <Mail className='w-4 h-4 text-gray-400' />
                    <span className='truncate'>{order.customer.email}</span>
                  </p>
                )}
                <p className='text-gray-700 flex items-center gap-2 font-mono text-xs sm:text-sm'>
                  <Phone className='w-4 h-4 text-gray-400' />
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>

            {/* Shipping Destination */}
            <div className='rounded-2xl border border-gray-100 bg-white p-5 space-y-3 shadow-xs'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold uppercase tracking-wider text-gray-400'>
                  Shipping Address
                </p>
                <span className='text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700'>
                  {order.shippingAddress.label}
                </span>
              </div>
              <div className='space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed'>
                <p className='line-clamp-2 font-medium'>{order.shippingAddress.address}</p>
                {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                  <p className='text-gray-500 font-medium text-xs'>
                    {[order.shippingAddress.pincode, order.shippingAddress.state]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
                {order.deliveryDate && (
                  <p className='text-primary-700 font-semibold flex items-center gap-1.5 pt-0.5 text-xs sm:text-sm'>
                    <Calendar className='w-4 h-4' /> Preferred: {order.deliveryDate}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Compact Payment & Financial Breakdown */}
        <div className='lg:col-span-4 space-y-4 sticky top-20'>
          {/* Payment & Breakdown Combined Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-xs space-y-4'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
              <span className='text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-700'>
                Payment & Total
              </span>
              <span className='inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-800 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200/60'>
                {order.paymentMethod === 'cod' ? (
                  <Banknote className='w-4 h-4 text-emerald-600' />
                ) : (
                  <CreditCard className='w-4 h-4 text-emerald-600' />
                )}
                <span>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'}</span>
              </span>
            </div>

            {order.paymentMethod === 'online' && (order.razorpayPaymentId || order.razorpayOrderId) && (
              <div className='bg-gray-50/90 rounded-xl p-3 border border-gray-100 space-y-1 text-xs font-mono text-gray-600'>
                {order.razorpayPaymentId && (
                  <p className='truncate'>
                    <span className='font-sans font-bold text-gray-500'>Payment ID: </span>
                    {order.razorpayPaymentId}
                  </p>
                )}
                {order.razorpayOrderId && (
                  <p className='truncate'>
                    <span className='font-sans font-bold text-gray-500'>Razorpay Order ID: </span>
                    {order.razorpayOrderId}
                  </p>
                )}
              </div>
            )}

            <div className='space-y-2.5 text-xs sm:text-sm text-gray-600'>
              <div className='flex justify-between'>
                <span>Items Subtotal</span>
                <span className='font-semibold text-gray-900 font-mono text-sm'>
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              {order.discountAmount > 0 && (
                <div className='flex justify-between text-emerald-700 font-semibold'>
                  <span>Discount {order.discountCode ? `(${order.discountCode})` : ''}</span>
                  <span className='font-mono text-sm'>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}

              {order.giftWrap && (
                <div className='flex justify-between text-primary-700 font-semibold'>
                  <span className='flex items-center gap-1.5'>
                    <Gift className='w-4 h-4 text-primary-500' /> Luxury Gift Wrap
                  </span>
                  <span className='font-mono text-sm'>+{formatCurrency(order.giftWrapFee || 25)}</span>
                </div>
              )}

              <div className='flex justify-between'>
                <span className='flex items-center gap-1.5 text-gray-500'>
                  <Truck className='w-4 h-4' /> Shipping Fee
                </span>
                <span className='font-semibold text-gray-900 font-mono text-sm'>
                  {order.shippingFee > 0 ? formatCurrency(order.shippingFee) : 'FREE'}
                </span>
              </div>

              <div className='flex justify-between pt-3 border-t border-gray-100 text-sm sm:text-base font-bold text-primary-700 items-center'>
                <span>Total Amount</span>
                <span className='text-lg sm:text-xl text-gray-900 font-mono font-extrabold'>
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
