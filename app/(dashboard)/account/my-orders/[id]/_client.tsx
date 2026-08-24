'use client';

import { useState } from 'react';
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
  Gift,
  MessageSquare,
  Copy,
  CheckCheck,
  Sparkles,
} from 'lucide-react';
import { useOrder } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/utils';
import {
  ORDER_STATUS_TONE,
  ORDER_TRACKING_STEPS,
  getOrderStepIndex,
} from '@/constants/orders';
import { toast } from 'sonner';

export default function MyOrderDetailClient({ orderId }: { orderId: string }) {
  const { data: order, isLoading, isError } = useOrder(orderId);
  const [copied, setCopied] = useState(false);

  const handleCopyOrderNumber = () => {
    if (!order?.orderNumber) return;
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    toast.success('Order number copied');
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className='py-16 flex flex-col items-center justify-center gap-2.5 text-gray-500'>
        <div className='w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shadow-2xs'>
          <Loader2 className='w-5 h-5 animate-spin text-primary-600' />
        </div>
        <p className='text-xs font-semibold text-gray-700'>Loading order details...</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className='py-16 text-center space-y-3.5 max-w-sm mx-auto'>
        <div className='w-12 h-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center mx-auto text-primary-500 shadow-2xs'>
          <ShoppingBag className='w-6 h-6' />
        </div>
        <div className='space-y-1'>
          <h2 className='font-serif text-lg font-bold text-gray-900'>Order Not Found</h2>
          <p className='text-xs text-gray-500 leading-relaxed'>
            We couldn&apos;t locate this order or it may no longer be available.
          </p>
        </div>
        <Link
          href='/account/my-orders'
          className='inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-500 text-white text-xs font-bold shadow-2xs hover:bg-primary-600 transition-all'
        >
          <ArrowLeft className='w-3.5 h-3.5' />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const currentStep = getOrderStepIndex(order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <div className='space-y-3.5 w-full'>
      {/* Compact Top Navigation & Header */}
      <div className='flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-pink-100/60'>
        <div className='flex items-center gap-2.5 flex-wrap'>
          <Link
            href='/account/my-orders'
            className='inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-primary-700 transition-colors mr-1'
          >
            <ArrowLeft className='w-3.5 h-3.5' /> Orders
          </Link>
          <span className='text-gray-300'>|</span>
          <div className='flex items-center gap-1.5'>
            <h1 className='font-serif text-lg sm:text-xl font-bold text-[#0F382C]'>
              #{order.orderNumber}
            </h1>
            <button
              type='button'
              onClick={handleCopyOrderNumber}
              className='p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer'
              title='Copy Order Number'
            >
              {copied ? (
                <CheckCheck className='w-3.5 h-3.5 text-emerald-600' />
              ) : (
                <Copy className='w-3.5 h-3.5' />
              )}
            </button>
          </div>
          <span className='text-[11px] text-gray-400 font-medium'>
            ({new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })})
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border shadow-2xs ${
            ORDER_STATUS_TONE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
          }`}
        >
          <span className='w-1.5 h-1.5 rounded-full bg-current' />
          {order.status}
        </span>
      </div>

      {/* Ultra-Compact Order Progress Stepper */}
      <div className='rounded-2xl border border-gray-100 bg-white px-4 py-2.5 shadow-2xs space-y-1.5'>
        <div className='flex items-center justify-between'>
          <span className='text-[10px] font-extrabold uppercase tracking-widest text-gray-400'>
            Order Progress
          </span>
          {!isCancelled && (
            <span className='text-[10px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100/70'>
              Stage {currentStep + 1} of {ORDER_TRACKING_STEPS.length} · {order.status}
            </span>
          )}
        </div>

        {isCancelled ? (
          <div className='rounded-xl border border-red-100 bg-red-50/80 px-3 py-1.5 text-xs font-semibold text-red-700'>
            ⚠️ This order was cancelled.
          </div>
        ) : (
          <div className='relative pt-0.5 pb-0.5'>
            {/* Connecting line */}
            <div className='hidden sm:block absolute top-2.5 left-[6%] right-[6%] h-0.5 bg-gray-100 z-0'>
              <div
                className='h-full bg-primary-500 transition-all duration-300'
                style={{
                  width: `${(Math.min(currentStep, ORDER_TRACKING_STEPS.length - 1) / (ORDER_TRACKING_STEPS.length - 1)) * 100}%`,
                }}
              />
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-1 relative z-10'>
              {ORDER_TRACKING_STEPS.map((step, index) => {
                const isComplete = index <= currentStep;
                const isCurrent = index === currentStep;

                return (
                  <div
                    key={step}
                    className='flex sm:flex-col sm:items-center gap-2 sm:gap-1'
                  >
                    <div
                      className={`w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full flex items-center justify-center shrink-0 border-[1.5px] transition-all duration-300 ${
                        isComplete
                          ? 'bg-primary-500 border-primary-500 text-white shadow-2xs'
                          : 'bg-white border-gray-200 text-gray-400'
                      } ${isCurrent ? 'ring-2 ring-primary-200 ring-offset-1' : ''}`}
                    >
                      {isComplete ? (
                        <Check className='w-2.5 h-2.5 stroke-[2.5]' />
                      ) : (
                        <span className='text-[9px] font-bold'>{index + 1}</span>
                      )}
                    </div>
                    <p
                      className={`text-[10px] sm:text-[11px] font-bold sm:text-center leading-tight transition-colors ${
                        isCurrent
                          ? 'text-[#0F382C]'
                          : isComplete
                            ? 'text-gray-800'
                            : 'text-gray-400'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Content Grid (7:5 split) */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start'>
        {/* Left Column: Ordered Items */}
        <div className='lg:col-span-7 space-y-3'>
          {/* Ordered Products Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-3.5 sm:p-4 shadow-2xs space-y-3'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-2.5'>
              <div className='flex items-center gap-1.5'>
                <Package className='w-4 h-4 text-primary-600' />
                <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900'>
                  Bouquet Items ({itemCount})
                </h3>
              </div>
              {order.giftWrap && (
                <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-50 text-primary-700 border border-pink-200 text-[11px] font-bold'>
                  <Gift className='w-3 h-3 text-primary-500' /> Luxury Wrap Included
                </span>
              )}
            </div>

            <div className='divide-y divide-gray-100'>
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className='py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3'
                >
                  <div className='flex items-center gap-3 min-w-0 flex-1'>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className='w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0 shadow-2xs'
                      />
                    ) : (
                      <div className='w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center shrink-0 text-primary-400'>
                        <Package className='w-5 h-5' />
                      </div>
                    )}
                    <div className='min-w-0 space-y-0.5 flex-1'>
                      <h4 className='font-serif font-bold text-xs sm:text-sm text-gray-900 truncate'>
                        {item.name}
                      </h4>
                      <div className='flex items-center gap-2 text-[11px] text-gray-500'>
                        <span className='px-2 py-0.2 rounded bg-gray-100 text-gray-700 font-semibold text-[10px]'>
                          Qty: {item.quantity}
                        </span>
                        {item.quantity > 1 && (
                          <span className='text-gray-400 text-[10px]'>
                            @{formatCurrency(item.price)}
                          </span>
                        )}
                      </div>
                      {item.giftNote && (
                        <p className='text-[10px] text-gray-600 italic bg-gray-50 px-2 py-1 rounded-md border border-gray-100 leading-tight truncate'>
                          &ldquo;{item.giftNote}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <p className='text-xs sm:text-sm font-bold text-[#0F382C] font-mono shrink-0'>
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Greeting Note */}
          {order.customNote && (
            <div className='rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3 space-y-1 shadow-2xs'>
              <div className='flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-900'>
                <MessageSquare className='w-3.5 h-3.5 text-amber-600' />
                <span>Card Message</span>
              </div>
              <p className='text-xs text-gray-800 italic bg-white/90 p-2.5 rounded-xl border border-amber-200/60'>
                &ldquo;{order.customNote}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Summary, Address & Payment */}
        <div className='lg:col-span-5 space-y-3'>
          {/* Order Financial Summary Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-3.5 sm:p-4 shadow-2xs space-y-2.5'>
            <h3 className='font-serif text-sm font-bold text-gray-900 border-b border-gray-100 pb-2'>
              Order Summary
            </h3>

            <div className='space-y-1.5 text-xs text-gray-600'>
              <div className='flex justify-between'>
                <span>Items Subtotal</span>
                <span className='font-semibold text-gray-900 font-mono'>
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              {order.discountAmount > 0 && (
                <div className='flex justify-between text-emerald-700 font-semibold'>
                  <span>Discount {order.discountCode ? `(${order.discountCode})` : ''}</span>
                  <span className='font-mono'>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}

              {order.giftWrap && (
                <div className='flex justify-between text-primary-700 font-semibold'>
                  <span className='flex items-center gap-1'>
                    <Gift className='w-3.5 h-3.5 text-primary-500' /> Luxury Wrap
                  </span>
                  <span className='font-mono'>+{formatCurrency(order.giftWrapFee || 25)}</span>
                </div>
              )}

              <div className='flex justify-between items-center'>
                <span className='flex items-center gap-1 text-gray-500'>
                  <Truck className='w-3.5 h-3.5' /> Delivery Fee
                </span>
                <span className='font-semibold text-gray-900 font-mono'>
                  {order.shippingFee > 0 ? formatCurrency(order.shippingFee) : (
                    <span className='text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100 text-[10px]'>
                      FREE
                    </span>
                  )}
                </span>
              </div>

              <div className='flex justify-between pt-2 border-t border-gray-100 text-sm sm:text-base font-bold text-[#0F382C] items-center'>
                <span>Total Amount</span>
                <span className='text-base sm:text-lg font-extrabold font-mono text-[#0F382C]'>
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery & Payment Grid (Compact Combined Layout) */}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
            {/* Delivery Address Card */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 space-y-1.5 shadow-2xs text-xs'>
              <div className='flex items-center justify-between border-b border-gray-100 pb-1.5'>
                <span className='text-[10px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1'>
                  <MapPin className='w-3 h-3 text-primary-500' /> Address
                </span>
                <span className='text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-gray-100 text-gray-600'>
                  {order.shippingAddress.label}
                </span>
              </div>
              <p className='font-bold text-gray-900 truncate'>{order.shippingAddress.name}</p>
              <p className='text-gray-600 line-clamp-2 leading-relaxed text-[11px]'>
                {order.shippingAddress.address}
              </p>
              {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                <p className='text-gray-400 text-[10px]'>
                  {[order.shippingAddress.pincode, order.shippingAddress.state].filter(Boolean).join(', ')}
                </p>
              )}
              <p className='text-gray-700 flex items-center gap-1 font-mono text-[11px] pt-0.5'>
                <Phone className='w-3 h-3 text-gray-400' />
                {order.shippingAddress.phone}
              </p>
              {order.deliveryDate && (
                <p className='text-primary-800 bg-pink-50/60 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 mt-1'>
                  <Calendar className='w-3 h-3 text-primary-500' /> {order.deliveryDate}
                </p>
              )}
            </div>

            {/* Payment Info Card */}
            <div className='rounded-2xl border border-gray-100 bg-white p-3 space-y-1.5 shadow-2xs text-xs'>
              <div className='flex items-center justify-between border-b border-gray-100 pb-1.5'>
                <span className='text-[10px] font-bold uppercase tracking-wider text-gray-500'>
                  Payment
                </span>
                <span
                  className={`text-[9px] px-2 py-0.2 rounded-full font-bold uppercase ${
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

              <div className='flex items-center gap-2 pt-0.5'>
                <div className={`p-1.5 rounded-lg shrink-0 ${
                  order.paymentMethod === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {order.paymentMethod === 'cod' ? (
                    <Banknote className='w-4 h-4' />
                  ) : (
                    <CreditCard className='w-4 h-4' />
                  )}
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='font-bold text-[11px] text-gray-900 truncate'>
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'}
                  </p>
                  <p className='text-[10px] text-gray-400'>
                    {order.paymentMethod === 'cod' ? 'Pay on delivery' : 'Secured payment'}
                  </p>
                </div>
              </div>

              {order.paymentMethod === 'online' && order.razorpayPaymentId && (
                <p className='text-[10px] font-mono text-gray-500 bg-gray-50 border border-gray-100 rounded-md px-2 py-1 truncate mt-1'>
                  ID: {order.razorpayPaymentId}
                </p>
              )}
            </div>
          </div>

          <div className='flex items-center gap-2 pt-1'>
            <Link
              href='/products'
              className='flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-primary-600 transition-all cursor-pointer'
            >
              <Sparkles className='w-3.5 h-3.5 text-secondary-300' />
              Shop More Blooms
            </Link>
            <Link
              href='/contact-us'
              className='px-3.5 py-2.5 rounded-xl bg-white border border-pink-200 text-xs font-bold text-primary-700 hover:bg-pink-50 transition-colors shadow-2xs whitespace-nowrap'
            >
              Need Help?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
