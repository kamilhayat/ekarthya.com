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
      <div className='py-20 flex flex-col items-center justify-center gap-3 text-gray-500'>
        <div className='w-11 h-11 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center shadow-xs'>
          <Loader2 className='w-6 h-6 animate-spin text-primary-600' />
        </div>
        <p className='text-xs font-bold text-gray-700'>Loading your order details...</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className='py-20 text-center space-y-4 max-w-sm mx-auto'>
        <div className='w-14 h-14 rounded-3xl bg-pink-50 border border-pink-100 flex items-center justify-center mx-auto text-primary-500 shadow-xs'>
          <ShoppingBag className='w-7 h-7' />
        </div>
        <div className='space-y-1.5'>
          <h2 className='font-serif text-lg font-bold text-gray-900'>Order Not Found</h2>
          <p className='text-xs text-gray-500 leading-relaxed'>
            We couldn&apos;t locate this order. It might have been updated or you may not have permission to view it.
          </p>
        </div>
        <Link
          href='/account/my-orders'
          className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-white text-xs font-bold shadow-xs hover:bg-primary-600 transition-all'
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
    <div className='space-y-5 w-full'>
      {/* Top Header & Breadcrumb */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 pb-2 border-b border-pink-100/60'>
        <div className='space-y-1'>
          <Link
            href='/account/my-orders'
            className='inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-primary-700 transition-colors'
          >
            <ArrowLeft className='w-3.5 h-3.5' /> Back to My Orders
          </Link>
          <div className='flex items-center gap-3 flex-wrap'>
            <div className='w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0 text-primary-600 shadow-2xs'>
              <ShoppingBag className='w-5 h-5' />
            </div>
            <div>
              <div className='flex items-center gap-2'>
                <h1 className='font-serif text-xl sm:text-2xl font-bold text-[#0F382C]'>
                  Order #{order.orderNumber}
                </h1>
                <button
                  type='button'
                  onClick={handleCopyOrderNumber}
                  className='p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer'
                  title='Copy Order Number'
                >
                  {copied ? (
                    <CheckCheck className='w-4 h-4 text-emerald-600' />
                  ) : (
                    <Copy className='w-4 h-4' />
                  )}
                </button>
              </div>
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

        <div className='flex items-center gap-2.5 self-start sm:self-center'>
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-2xs ${
              ORDER_STATUS_TONE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
            }`}
          >
            <span className='w-1.5 h-1.5 rounded-full bg-current' />
            {order.status}
          </span>
        </div>
      </div>

      {/* Balanced Order Progress Stepper */}
      <div className='rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-xs space-y-3'>
        <div className='flex items-center justify-between'>
          <span className='text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-gray-400'>
            Order Progress
          </span>
          {!isCancelled && (
            <span className='text-[11px] font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full border border-primary-100/70'>
              Stage {currentStep + 1} of {ORDER_TRACKING_STEPS.length} · {order.status}
            </span>
          )}
        </div>

        {isCancelled ? (
          <div className='rounded-xl border border-red-100 bg-red-50/80 px-4 py-2.5 text-xs font-semibold text-red-700'>
            ⚠️ This order has been cancelled.
          </div>
        ) : (
          <div className='relative pt-1 pb-1'>
            {/* Background connecting track */}
            <div className='hidden sm:block absolute top-[15px] left-[7%] right-[7%] h-0.5 bg-gray-100 z-0'>
              <div
                className='h-full bg-primary-500 transition-all duration-400'
                style={{
                  width: `${(Math.min(currentStep, ORDER_TRACKING_STEPS.length - 1) / (ORDER_TRACKING_STEPS.length - 1)) * 100}%`,
                }}
              />
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-5 gap-2.5 sm:gap-1 relative z-10'>
              {ORDER_TRACKING_STEPS.map((step, index) => {
                const isComplete = index <= currentStep;
                const isCurrent = index === currentStep;

                return (
                  <div
                    key={step}
                    className='flex sm:flex-col sm:items-center gap-2.5 sm:gap-1.5'
                  >
                    <div
                      className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                        isComplete
                          ? 'bg-primary-500 border-primary-500 text-white shadow-2xs'
                          : 'bg-white border-gray-200 text-gray-400'
                      } ${isCurrent ? 'ring-3 ring-primary-100 ring-offset-1' : ''}`}
                    >
                      {isComplete ? (
                        <Check className='w-3.5 h-3.5 stroke-[2.5]' />
                      ) : (
                        <span className='text-[10px] font-bold'>{index + 1}</span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] sm:text-xs font-bold sm:text-center leading-tight transition-colors ${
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

      {/* Main 2-Column Grid */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'>
        {/* Left Column (7 cols): Items & Personal Message */}
        <div className='lg:col-span-7 space-y-4'>
          {/* Ordered Products Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-4'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
              <div className='flex items-center gap-2'>
                <Package className='w-4.5 h-4.5 text-primary-600' />
                <h3 className='font-serif text-base font-bold text-gray-900'>
                  Items in Bouquet ({itemCount})
                </h3>
              </div>
              {order.giftWrap && (
                <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-primary-700 border border-pink-200 text-xs font-bold'>
                  <Gift className='w-3.5 h-3.5 text-primary-500' /> Luxury Wrap Included
                </span>
              )}
            </div>

            <div className='divide-y divide-gray-100'>
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className='py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3.5'
                >
                  <div className='flex items-center gap-3.5 min-w-0 flex-1'>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className='w-14 h-14 rounded-2xl object-cover border border-gray-100 shrink-0 shadow-2xs'
                      />
                    ) : (
                      <div className='w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center shrink-0 text-primary-400'>
                        <Package className='w-5 h-5' />
                      </div>
                    )}
                    <div className='min-w-0 space-y-1 flex-1'>
                      <h4 className='font-serif font-bold text-sm text-gray-900 truncate'>
                        {item.name}
                      </h4>
                      <div className='flex items-center gap-2 text-xs text-gray-500'>
                        <span className='px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700 font-semibold text-[11px]'>
                          Qty: {item.quantity}
                        </span>
                        {item.quantity > 1 && (
                          <span className='text-gray-400 text-xs'>
                            ({formatCurrency(item.price)} each)
                          </span>
                        )}
                      </div>
                      {item.giftNote && (
                        <p className='text-xs text-gray-600 italic bg-gray-50 p-2 rounded-xl border border-gray-100 leading-relaxed truncate'>
                          &ldquo;{item.giftNote}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <p className='text-sm font-bold text-[#0F382C] font-mono shrink-0'>
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Greeting Note */}
          {order.customNote && (
            <div className='rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4 space-y-2 shadow-2xs'>
              <div className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900'>
                <MessageSquare className='w-4 h-4 text-amber-600' />
                <span>Card Message / Note</span>
              </div>
              <p className='text-xs sm:text-sm text-gray-800 leading-relaxed italic bg-white/90 p-3 rounded-xl border border-amber-200/70 shadow-2xs'>
                &ldquo;{order.customNote}&rdquo;
              </p>
            </div>
          )}

          {/* Help & Support Banner */}
          <div className='rounded-2xl border border-pink-100 bg-linear-to-r from-[#FFF8F9] to-[#F4FAF7] p-4 flex items-center justify-between gap-4'>
            <div className='space-y-0.5'>
              <p className='text-xs sm:text-sm font-bold text-[#0F382C]'>
                Need help with your bouquet?
              </p>
              <p className='text-[11px] text-gray-500'>
                Contact our concierge for delivery adjustments or questions.
              </p>
            </div>
            <Link
              href='/contact-us'
              className='px-3.5 py-1.5 rounded-xl bg-white border border-pink-200 text-xs font-bold text-primary-700 hover:bg-pink-50 transition-colors shrink-0 shadow-2xs'
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Right Column (5 cols): Financial Summary, Address & Payment */}
        <div className='lg:col-span-5 space-y-4'>
          {/* Order Financial Summary Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3'>
            <h3 className='font-serif text-base font-bold text-gray-900 border-b border-gray-100 pb-2.5'>
              Order Summary
            </h3>

            <div className='space-y-2 text-xs sm:text-sm text-gray-600'>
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
                  <span className='flex items-center gap-1.5'>
                    <Gift className='w-4 h-4 text-primary-500' /> Luxury Gift Wrapping
                  </span>
                  <span className='font-mono'>+{formatCurrency(order.giftWrapFee || 25)}</span>
                </div>
              )}

              <div className='flex justify-between items-center'>
                <span className='flex items-center gap-1.5 text-gray-500'>
                  <Truck className='w-4 h-4' /> Delivery Fee
                </span>
                <span className='font-semibold text-gray-900 font-mono'>
                  {order.shippingFee > 0 ? formatCurrency(order.shippingFee) : (
                    <span className='text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-[11px]'>
                      FREE
                    </span>
                  )}
                </span>
              </div>

              <div className='flex justify-between pt-2.5 border-t border-gray-100 text-base sm:text-lg font-bold text-[#0F382C] items-center'>
                <span>Total Amount</span>
                <span className='text-lg font-extrabold font-mono text-[#0F382C]'>
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Address Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 space-y-2.5 shadow-xs'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-2'>
              <span className='text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5'>
                <MapPin className='w-3.5 h-3.5 text-primary-500' /> Delivery Address
              </span>
              <span className='text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-gray-100 text-gray-700'>
                {order.shippingAddress.label}
              </span>
            </div>

            <div className='space-y-1 text-xs sm:text-sm text-gray-700'>
              <p className='font-bold text-gray-900 text-sm'>
                {order.shippingAddress.name}
              </p>
              <p className='text-gray-600 leading-relaxed text-xs sm:text-sm'>
                {order.shippingAddress.address}
              </p>
              {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                <p className='text-gray-500 font-medium text-xs'>
                  {[order.shippingAddress.pincode, order.shippingAddress.state]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
              <p className='text-gray-700 flex items-center gap-1.5 pt-1 font-mono text-xs'>
                <Phone className='w-3.5 h-3.5 text-gray-400' />
                {order.shippingAddress.phone}
              </p>
              {order.deliveryDate && (
                <div className='mt-2 p-2 rounded-xl bg-pink-50/70 border border-pink-100 text-primary-800 text-xs font-semibold flex items-center gap-2'>
                  <Calendar className='w-3.5 h-3.5 text-primary-500 shrink-0' />
                  <span>Preferred Date: {order.deliveryDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Method Card */}
          <div className='rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 space-y-2.5 shadow-xs'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-2'>
              <span className='text-xs font-bold uppercase tracking-wider text-gray-500'>
                Payment Method
              </span>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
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

            <div className='flex items-center gap-3'>
              <div className={`p-2 rounded-xl shrink-0 ${
                order.paymentMethod === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {order.paymentMethod === 'cod' ? (
                  <Banknote className='w-4.5 h-4.5' />
                ) : (
                  <CreditCard className='w-4.5 h-4.5' />
                )}
              </div>
              <div className='min-w-0 flex-1'>
                <p className='font-bold text-xs sm:text-sm text-gray-900'>
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Online Payment (Razorpay)'}
                </p>
                <p className='text-[11px] text-gray-500'>
                  {order.paymentMethod === 'cod'
                    ? 'Pay upon doorstep delivery'
                    : 'Secured transaction'}
                </p>
              </div>
            </div>

            {order.paymentMethod === 'online' && order.razorpayPaymentId && (
              <div className='pt-1'>
                <p className='text-[11px] font-mono text-gray-500 bg-gray-50 border border-gray-100 rounded-xl px-2.5 py-1.5 truncate'>
                  <span className='font-sans font-semibold text-gray-400'>Payment ID: </span>
                  {order.razorpayPaymentId}
                </p>
              </div>
            )}
          </div>

          <Link
            href='/products'
            className='w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all cursor-pointer'
          >
            <Sparkles className='w-4 h-4 text-secondary-300' />
            Explore More Botanical Blooms
          </Link>
        </div>
      </div>
    </div>
  );
}
