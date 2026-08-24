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
  ShieldCheck,
  Headphones,
  Clock,
  Flower2,
  Printer,
  ChevronRight,
} from 'lucide-react';
import { useOrder } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/utils';
import {
  ORDER_STATUS_TONE,
  ORDER_TRACKING_STEPS,
  getOrderStepIndex,
} from '@/constants/orders';
import { toast } from 'sonner';

const STEP_DESCRIPTIONS: Record<string, string> = {
  'Order Placed': 'Confirmed & logged in our botanical studio',
  'Arranging': 'Handcrafted by artisan florists',
  'Quality Inspected': 'Checked for freshness & aesthetic finish',
  'Out for Delivery': 'Handed over to courier & en route',
  'Delivered': 'Safely delivered to destination',
};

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

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className='min-h-[55vh] flex flex-col items-center justify-center gap-3 text-gray-500'>
        <div className='w-12 h-12 rounded-2xl bg-[#0F382C]/5 border border-[#0F382C]/10 flex items-center justify-center shadow-xs'>
          <Loader2 className='w-6 h-6 animate-spin text-[#0F382C]' />
        </div>
        <p className='text-xs font-bold text-gray-700 tracking-wide'>
          Fetching your order details...
        </p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className='py-20 text-center space-y-4 max-w-md mx-auto'>
        <div className='w-16 h-16 rounded-3xl bg-pink-50 border border-pink-100 flex items-center justify-center mx-auto text-primary-500 shadow-xs'>
          <ShoppingBag className='w-8 h-8' />
        </div>
        <div className='space-y-1'>
          <h2 className='font-serif text-2xl font-bold text-gray-900'>Order Not Found</h2>
          <p className='text-xs text-gray-500 leading-relaxed'>
            We couldn&apos;t find this order record. Please check your order history.
          </p>
        </div>
        <Link
          href='/account/my-orders'
          className='inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary-500 text-white text-xs font-bold shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all'
        >
          <ArrowLeft className='w-4 h-4' />
          Return to My Orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const currentStep = getOrderStepIndex(order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <div className='w-full max-w-7xl mx-auto space-y-6 pb-12 print:p-0 print:space-y-4'>
      {/* 1. Sleek Navigation & Actions Bar */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/80'>
        <div className='flex items-center gap-3'>
          <Link
            href='/account/my-orders'
            className='w-9 h-9 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:text-stone-900 hover:border-stone-400 transition-colors shadow-2xs'
            title='Back to orders'
          >
            <ArrowLeft className='w-4 h-4' />
          </Link>
          <div>
            <div className='flex items-center gap-2'>
              <h1 className='font-serif text-xl sm:text-2xl font-bold text-[#0F382C]'>
                Order #{order.orderNumber}
              </h1>
              <button
                type='button'
                onClick={handleCopyOrderNumber}
                className='p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer'
                title='Copy Order Number'
              >
                {copied ? (
                  <CheckCheck className='w-4 h-4 text-emerald-600' />
                ) : (
                  <Copy className='w-4 h-4' />
                )}
              </button>
            </div>
            <p className='text-xs text-stone-500 font-medium flex items-center gap-1.5'>
              <Clock className='w-3.5 h-3.5 text-stone-400' />
              Placed on{' '}
              {new Date(order.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2.5 self-start sm:self-center'>
          <button
            type='button'
            onClick={handlePrint}
            className='hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer'
          >
            <Printer className='w-3.5 h-3.5 text-stone-500' />
            Print Receipt
          </button>
          <span
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border shadow-2xs ${
              ORDER_STATUS_TONE[order.status] || 'bg-stone-100 text-stone-700 border-stone-200'
            }`}
          >
            <span className='w-2 h-2 rounded-full bg-current animate-pulse' />
            {order.status}
          </span>
        </div>
      </div>

      {/* 2. Main 12-Column Responsive Layout */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
        {/* ================= LEFT MAIN STAGE (7 Cols) ================= */}
        <div className='lg:col-span-7 space-y-6'>
          {/* Progress Timeline Stepper Card */}
          <div className='rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-5'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-3.5'>
              <div className='flex items-center gap-2'>
                <div className='w-8 h-8 rounded-xl bg-[#0F382C]/5 text-[#0F382C] flex items-center justify-center'>
                  <Truck className='w-4 h-4' />
                </div>
                <div>
                  <h2 className='font-serif text-base font-bold text-stone-900'>
                    Live Order Tracker
                  </h2>
                  <p className='text-[11px] text-stone-500'>
                    Real-time status of your floral arrangement
                  </p>
                </div>
              </div>

              {!isCancelled && (
                <span className='text-[11px] font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-full border border-primary-100/70'>
                  Stage {currentStep + 1} of {ORDER_TRACKING_STEPS.length}
                </span>
              )}
            </div>

            {isCancelled ? (
              <div className='rounded-2xl border border-red-100 bg-red-50/80 p-4 text-xs text-red-800 space-y-1'>
                <p className='font-bold'>⚠️ This order has been cancelled.</p>
                <p className='text-red-600'>
                  If payment was deducted, it will be refunded back to your original payment method.
                </p>
              </div>
            ) : (
              <div className='space-y-4'>
                {/* Desktop Stepper */}
                <div className='relative hidden sm:block pt-3 pb-2'>
                  <div className='absolute top-5.25 left-[6%] right-[6%] h-1 bg-stone-100 rounded-full z-0'>
                    <div
                      className='h-full bg-primary-500 rounded-full transition-all duration-500'
                      style={{
                        width: `${(Math.min(currentStep, ORDER_TRACKING_STEPS.length - 1) / (ORDER_TRACKING_STEPS.length - 1)) * 100}%`,
                      }}
                    />
                  </div>

                  <div className='grid grid-cols-5 gap-2 relative z-10'>
                    {ORDER_TRACKING_STEPS.map((step, index) => {
                      const isComplete = index <= currentStep;
                      const isCurrent = index === currentStep;

                      return (
                        <div key={step} className='flex flex-col items-center text-center space-y-1.5'>
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 ${
                              isComplete
                                ? 'bg-primary-500 border-primary-500 text-white shadow-xs'
                                : 'bg-white border-stone-200 text-stone-400'
                            } ${isCurrent ? 'ring-4 ring-primary-100 ring-offset-2 scale-110' : ''}`}
                          >
                            {isComplete ? (
                              <Check className='w-4 h-4 stroke-3' />
                            ) : (
                              <span className='text-[11px] font-bold'>{index + 1}</span>
                            )}
                          </div>
                          <div className='space-y-0.5 px-0.5'>
                            <p
                              className={`text-[11px] font-bold leading-tight ${
                                isCurrent
                                  ? 'text-[#0F382C]'
                                  : isComplete
                                    ? 'text-stone-900'
                                    : 'text-stone-400'
                              }`}
                            >
                              {step}
                            </p>
                            <p className='text-[9px] text-stone-400 leading-tight line-clamp-2'>
                              {STEP_DESCRIPTIONS[step]}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Stepper */}
                <div className='sm:hidden space-y-3 divide-y divide-stone-100'>
                  {ORDER_TRACKING_STEPS.map((step, index) => {
                    const isComplete = index <= currentStep;
                    const isCurrent = index === currentStep;

                    return (
                      <div key={step} className='flex items-start gap-3 pt-2.5 first:pt-0'>
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                            isComplete
                              ? 'bg-primary-500 border-primary-500 text-white'
                              : 'bg-white border-stone-200 text-stone-400'
                          } ${isCurrent ? 'ring-2 ring-primary-100' : ''}`}
                        >
                          {isComplete ? (
                            <Check className='w-3 h-3 stroke-3' />
                          ) : (
                            <span className='text-[10px] font-bold'>{index + 1}</span>
                          )}
                        </div>
                        <div className='space-y-0.5 min-w-0 flex-1'>
                          <p
                            className={`text-xs font-bold ${
                              isCurrent
                                ? 'text-primary-700'
                                : isComplete
                                  ? 'text-stone-900'
                                  : 'text-stone-400'
                            }`}
                          >
                            {step}
                          </p>
                          <p className='text-[11px] text-stone-400 leading-tight'>
                            {STEP_DESCRIPTIONS[step]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Ordered Bouquet Items List */}
          <div className='rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-3.5'>
              <div className='flex items-center gap-2'>
                <div className='w-8 h-8 rounded-xl bg-pink-50 text-primary-600 flex items-center justify-center'>
                  <Package className='w-4 h-4' />
                </div>
                <div>
                  <h2 className='font-serif text-base font-bold text-stone-900'>
                    Bouquet Items
                  </h2>
                  <p className='text-[11px] text-stone-500'>
                    {itemCount} floral piece{itemCount !== 1 ? 's' : ''} in package
                  </p>
                </div>
              </div>

              {order.giftWrap && (
                <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 text-primary-700 border border-pink-200 text-xs font-bold'>
                  <Gift className='w-3.5 h-3.5 text-primary-500' /> Luxury Box Wrapping
                </span>
              )}
            </div>

            <div className='divide-y divide-stone-100'>
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className='py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4'
                >
                  <div className='flex items-center gap-3.5 min-w-0 flex-1'>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className='w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover border border-stone-100 shrink-0 shadow-2xs'
                      />
                    ) : (
                      <div className='w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-stone-50 flex items-center justify-center shrink-0 text-stone-400'>
                        <Flower2 className='w-7 h-7' />
                      </div>
                    )}
                    <div className='min-w-0 space-y-1 flex-1'>
                      <h3 className='font-serif font-bold text-sm sm:text-base text-stone-900 truncate'>
                        {item.name}
                      </h3>
                      <div className='flex items-center gap-2 text-xs text-stone-500 flex-wrap'>
                        <span className='px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 font-semibold text-[11px]'>
                          Qty: {item.quantity}
                        </span>
                        {item.quantity > 1 && (
                          <span className='text-stone-400 text-xs font-mono'>
                            {formatCurrency(item.price)} each
                          </span>
                        )}
                      </div>
                      {item.giftNote && (
                        <p className='text-xs text-stone-600 italic bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-100 leading-relaxed truncate'>
                          &ldquo;{item.giftNote}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className='text-right shrink-0'>
                    <p className='text-base font-bold text-[#0F382C] font-mono'>
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Greeting Card Message (If Provided) */}
          {order.customNote && (
            <div className='rounded-3xl border border-amber-200/90 bg-amber-50/40 p-5 space-y-2.5 shadow-xs'>
              <div className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900'>
                <MessageSquare className='w-4 h-4 text-amber-600' />
                <span>Personal Greeting Card Message</span>
              </div>
              <div className='bg-white/95 p-4 rounded-2xl border border-amber-200/70 shadow-2xs'>
                <p className='text-xs sm:text-sm text-stone-800 leading-relaxed italic'>
                  &ldquo;{order.customNote}&rdquo;
                </p>
              </div>
            </div>
          )}

          {/* Quality & Freshness Guarantee Seal */}
          <div className='rounded-3xl border border-stone-200/80 bg-linear-to-r from-[#FFF8F9] to-[#F4FAF7] p-4 sm:p-5 flex items-center gap-4 shadow-2xs'>
            <div className='w-11 h-11 rounded-2xl bg-white border border-pink-200/80 flex items-center justify-center shrink-0 text-primary-500 shadow-2xs'>
              <ShieldCheck className='w-6 h-6' />
            </div>
            <div className='space-y-0.5'>
              <p className='text-xs sm:text-sm font-bold text-[#0F382C]'>
                Ekarthya Botanical Guarantee
              </p>
              <p className='text-xs text-stone-500 leading-relaxed'>
                Handpicked, fresh blooms packaged in temperature-controlled luxury boxes with moisture wraps.
              </p>
            </div>
          </div>
        </div>

        {/* ================= RIGHT SIDEBAR (5 Cols) ================= */}
        <div className='lg:col-span-5 space-y-5 sticky top-20'>
          {/* Order Financial Receipt Card */}
          <div className='rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-3'>
              <h2 className='font-serif text-base font-bold text-stone-900'>
                Payment Receipt
              </h2>
              <span className='text-xs text-stone-400 font-mono'>
                INR ({itemCount} item{itemCount !== 1 ? 's' : ''})
              </span>
            </div>

            <div className='space-y-2.5 text-xs sm:text-sm text-stone-600'>
              <div className='flex justify-between items-center'>
                <span>Items Subtotal</span>
                <span className='font-semibold text-stone-900 font-mono'>
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              {order.discountAmount > 0 && (
                <div className='flex justify-between items-center text-emerald-700 font-semibold'>
                  <span>Discount {order.discountCode ? `(${order.discountCode})` : ''}</span>
                  <span className='font-mono'>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}

              {order.giftWrap && (
                <div className='flex justify-between items-center text-primary-700 font-semibold'>
                  <span className='flex items-center gap-1.5'>
                    <Gift className='w-4 h-4 text-primary-500' /> Luxury Box Wrapping
                  </span>
                  <span className='font-mono'>+{formatCurrency(order.giftWrapFee || 25)}</span>
                </div>
              )}

              <div className='flex justify-between items-center'>
                <span className='flex items-center gap-1.5 text-stone-500'>
                  <Truck className='w-4 h-4' /> Delivery & Handling
                </span>
                <span className='font-semibold text-stone-900 font-mono'>
                  {order.shippingFee > 0 ? (
                    formatCurrency(order.shippingFee)
                  ) : (
                    <span className='text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-[11px]'>
                      FREE
                    </span>
                  )}
                </span>
              </div>

              <div className='flex justify-between pt-3 border-t border-stone-100 text-base sm:text-lg font-bold text-[#0F382C] items-center'>
                <span>Total Amount</span>
                <span className='text-lg sm:text-xl font-extrabold font-mono text-[#0F382C]'>
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Destination Card */}
          <div className='rounded-3xl border border-stone-200/80 bg-white p-5 space-y-3 shadow-xs'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-2.5'>
              <span className='text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5'>
                <MapPin className='w-4 h-4 text-primary-500' /> Delivery Destination
              </span>
              <span className='text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700'>
                {order.shippingAddress.label}
              </span>
            </div>

            <div className='space-y-1 text-xs sm:text-sm text-stone-700'>
              <p className='font-bold text-stone-900 text-sm'>
                {order.shippingAddress.name}
              </p>
              <p className='text-stone-600 leading-relaxed text-xs sm:text-sm'>
                {order.shippingAddress.address}
              </p>
              {(order.shippingAddress.pincode || order.shippingAddress.state) && (
                <p className='text-stone-500 font-medium text-xs'>
                  {[order.shippingAddress.pincode, order.shippingAddress.state]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
              <p className='text-stone-700 flex items-center gap-1.5 pt-1 font-mono text-xs'>
                <Phone className='w-3.5 h-3.5 text-stone-400' />
                {order.shippingAddress.phone}
              </p>
              {order.deliveryDate && (
                <div className='mt-2.5 p-2 rounded-xl bg-pink-50/70 border border-pink-100 text-primary-800 text-xs font-semibold flex items-center gap-2'>
                  <Calendar className='w-4 h-4 text-primary-500 shrink-0' />
                  <span>Preferred Delivery: {order.deliveryDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Method Card */}
          <div className='rounded-3xl border border-stone-200/80 bg-white p-5 space-y-3 shadow-xs'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-2.5'>
              <span className='text-xs font-bold uppercase tracking-wider text-stone-500'>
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
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  order.paymentMethod === 'online'
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {order.paymentMethod === 'online' ? (
                  <CreditCard className='w-5 h-5' />
                ) : (
                  <Banknote className='w-5 h-5' />
                )}
              </div>
              <div className='min-w-0 flex-1'>
                <p className='font-bold text-sm text-stone-900'>
                  {order.paymentMethod === 'online'
                    ? 'Online Payment (Razorpay)'
                    : 'Cash on Delivery (COD)'}
                </p>
                <p className='text-xs text-stone-500'>
                  {order.paymentMethod === 'online'
                    ? '100% Encrypted & Verified'
                    : 'Pay cash upon doorstep arrival'}
                </p>
              </div>
            </div>

            {order.paymentMethod === 'online' && order.razorpayPaymentId && (
              <div className='pt-1'>
                <p className='text-[11px] font-mono text-stone-600 bg-stone-50 border border-stone-100 rounded-xl px-3 py-2 truncate'>
                  <span className='font-sans font-semibold text-stone-400'>Payment ID: </span>
                  {order.razorpayPaymentId}
                </p>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className='space-y-2.5 pt-1'>
            <Link
              href='/products'
              className='w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all cursor-pointer'
            >
              <Sparkles className='w-4 h-4 text-secondary-300' />
              Explore More Floral Creations
            </Link>
            <Link
              href='/contact-us'
              className='w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white border border-stone-200 px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 transition-colors shadow-2xs'
            >
              <Headphones className='w-4 h-4 text-primary-500' />
              Need Help with this Order?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
