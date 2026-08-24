'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useCartStore } from '@/store/cartStore';
import { useAddresses } from '@/hooks/useAddresses';
import { useStoreSettings } from '@/hooks/useSettings';
import { useCreateOrder, useGuestCheckout } from '@/hooks/useOrders';
import { useRazorpayCheckout } from '@/hooks/useRazorpayCheckout';
import { formatCurrency } from '@/lib/utils';
import { CheckoutFormData, GuestCheckoutFormData } from '@/server/schemas';
import { signIn } from 'next-auth/react';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Truck,
  MapPin,
  Home,
  Briefcase,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Flower2,
  Gift,
  Palette,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import AddressModal from '@/components/features/cart/AddressModal';
import CheckoutForm from '@/components/forms/CheckoutForm';
import GuestCheckoutForm from '@/components/forms/GuestCheckoutForm';
import CouponForm from '@/components/forms/CouponForm';
import confetti from 'canvas-confetti';

export default function CartView() {
  const router = useRouter();
  const { isAuthenticated } = useCurrentUser();
  const { cart, removeFromCart, updateQuantity, clearCart, fetchUserCart } =
    useCartStore();
  const { data: addresses = [] } = useAddresses();
  const { data: storeSettings } = useStoreSettings();
  const createOrderMutation = useCreateOrder();
  const guestCheckoutMutation = useGuestCheckout();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    fetchUserCart();
  }, [fetchUserCart]);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(
    null,
  );
  const [placedPaymentMethod, setPlacedPaymentMethod] = useState<'cod' | 'online'>('cod');
  const [redirectCountdown, setRedirectCountdown] = useState(3);

  const { processPayment, isProcessing: isProcessingRazorpay } = useRazorpayCheckout({
    onSuccess: ({ orderNumber }) => {
      clearCart();
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D9777F', '#0F382C', '#D4AF37', '#FFF0F2'],
        });
      } catch { }
      setPlacedPaymentMethod('online');
      setPlacedOrderNumber(orderNumber);
    },
  });

  useEffect(() => {
    if (!placedOrderNumber) return;

    // Instantly scroll smoothly to top so the success screen is in full view
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setRedirectCountdown(3);

    const countdownInterval = setInterval(() => {
      setRedirectCountdown((prev) => (prev > 1 ? prev - 1 : prev));
    }, 1000);

    const redirectTimer = setTimeout(() => {
      router.push('/account/my-orders');
    }, 3000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(redirectTimer);
    };
  }, [placedOrderNumber, router]);

  // Discount State from Promo Coupon Code
  const [appliedDiscountAmount, setAppliedDiscountAmount] = useState<number>(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');

  // Gift Wrap state (+₹25)
  const [isGiftWrap, setIsGiftWrap] = useState<boolean>(false);
  const giftWrapFee = isGiftWrap ? 25 : 0;

  const selectedAddr =
    addresses.find((a: any) => a.id === selectedAddressId) || addresses[0];

  // Dynamic Shipping Fee Calculation based on Store Settings in DB
  const rawSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const freeShippingThreshold = storeSettings?.freeShippingMinAmount ?? 999;
  const standardShippingFee = storeSettings?.standardShippingFee ?? 99;
  const isFreeShipping =
    rawSubtotal >= freeShippingThreshold || rawSubtotal === 0;
  const shippingFee = isFreeShipping ? 0 : standardShippingFee;

  const discountAmount = appliedDiscountAmount;
  const totalAmount = Math.max(
    0,
    rawSubtotal - discountAmount + shippingFee + giftWrapFee,
  );

  const handleCheckoutSubmit = async (data: CheckoutFormData) => {
    if (!selectedAddr) {
      setIsAddressModalOpen(true);
      return;
    }

    const orderPayload = {
      items: cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        image: item.image || '',
        giftNote: item.giftNote || '',
        quantity: item.quantity,
      })),
      shippingAddress: {
        label: selectedAddr.label,
        name: selectedAddr.name,
        phone: selectedAddr.phone,
        email: selectedAddr.email || '',
        address: selectedAddr.address,
        pincode: selectedAddr.pincode || '',
        state: selectedAddr.state || '',
      },
      subtotal: rawSubtotal,
      discountAmount,
      discountCode: appliedCouponCode,
      shippingFee,
      giftWrap: isGiftWrap,
      giftWrapFee,
      customNote: data.customNote || '',
      totalAmount,
      deliveryDate: data.deliveryDate || '',
    };

    if (data.paymentMethod === 'online') {
      await processPayment(
        {
          ...orderPayload,
          paymentMethod: 'online',
        },
        false,
      );
      return;
    }

    try {
      const result = await createOrderMutation.mutateAsync({
        ...orderPayload,
        paymentMethod: 'cod',
      });

      clearCart();

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D9777F', '#0F382C', '#D4AF37', '#FFF0F2'],
        });
      } catch { }

      setPlacedPaymentMethod('cod');
      setPlacedOrderNumber(result?.data?.orderNumber || 'Confirmed');
    } catch {
      // Error toast handled by mutation
    }
  };

  const handleGuestCheckoutSubmit = async (data: GuestCheckoutFormData) => {
    const guestOrderPayload = {
      items: cart.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        image: item.image || '',
        giftNote: item.giftNote || '',
        quantity: item.quantity,
      })),
      shippingAddress: {
        label: data.label,
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        pincode: data.pincode,
        state: data.state,
      },
      subtotal: rawSubtotal,
      discountAmount,
      discountCode: appliedCouponCode,
      shippingFee,
      giftWrap: isGiftWrap,
      giftWrapFee,
      customNote: data.customNote || '',
      totalAmount,
      deliveryDate: data.deliveryDate || '',
    };

    if (data.paymentMethod === 'online') {
      await processPayment(
        {
          ...guestOrderPayload,
          paymentMethod: 'online',
        },
        true,
      );
      return;
    }

    try {
      const result = await guestCheckoutMutation.mutateAsync({
        ...guestOrderPayload,
        paymentMethod: 'cod',
      });

      if (result?.data?.credentials) {
        await signIn('credentials', {
          email: result.data.credentials.email,
          password: result.data.credentials.password,
          redirect: false,
        });
      }

      clearCart();

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D9777F', '#0F382C', '#D4AF37', '#FFF0F2'],
        });
      } catch { }

      setPlacedPaymentMethod('cod');
      setPlacedOrderNumber(result?.data?.order.orderNumber || 'Confirmed');
    } catch {
      // Error toast handled by mutation
    }
  };

  const IconLabel =
    selectedAddr?.label.toLowerCase().includes('office') ||
      selectedAddr?.label.toLowerCase().includes('work')
      ? Briefcase
      : Home;

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8'>
      {/* Header Bar */}
      <div className='flex items-center justify-between pb-6 border-b border-pink-100'>
        <div className='space-y-1'>
          <Link
            href='/'
            className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-[#0F382C] transition-colors'
          >
            <ArrowLeft className='w-4 h-4' /> Continue Shopping
          </Link>
          <h1 className='font-serif text-2xl sm:text-4xl font-bold text-[#0F382C]'>
            Your Shopping Bag
          </h1>
        </div>

        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className='text-xs font-bold text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer bg-gray-100 hover:bg-red-50 px-3 py-1.5 rounded-xl'
          >
            <Trash2 className='w-3.5 h-3.5' /> Clear Bag
          </button>
        )}
      </div>

      {placedOrderNumber ? (
        <div className='relative overflow-hidden rounded-4xl border border-emerald-100 bg-linear-to-br from-emerald-50/80 via-white to-[#FFF8F9] shadow-sm'>
          <div className='pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-emerald-200/30 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-primary-200/20 blur-3xl' />

          <div className='relative px-6 py-14 sm:px-10 sm:py-16 text-center max-w-lg mx-auto space-y-6 animate-in zoom-in-95 duration-300'>
            <div className='w-20 h-20 rounded-[1.75rem] bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50 shadow-lg'>
              <CheckCircle2 className='w-10 h-10' />
            </div>

            <div className='space-y-2'>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-700'>
                {placedPaymentMethod === 'online' ? 'Payment Verified & Order Confirmed' : 'Order Placed'}
              </span>
              <h2 className='font-serif text-3xl font-bold text-[#0F382C]'>
                Thank you for your order!
              </h2>
              <p className='text-sm font-bold text-primary-600 uppercase tracking-wider'>
                Order #{placedOrderNumber}
              </p>
              <p className='text-sm text-gray-600 leading-relaxed pt-1'>
                {placedPaymentMethod === 'online'
                  ? 'Your payment via Razorpay has been received & verified. Your handcrafted botanical arrangement is being prepared with care.'
                  : 'Your handcrafted arrangement will be prepared with care. Cash on delivery — pay when it arrives.'}
              </p>
            </div>

            <div className='rounded-2xl border border-gray-100 bg-white/80 px-4 py-3 text-sm text-gray-600 flex items-center justify-center gap-2'>
              <Loader2 className='w-4 h-4 animate-spin text-primary-500' />
              <span>
                Redirecting to My Orders in{' '}
                <span className='font-bold text-primary-600'>
                  {redirectCountdown}s
                </span>
              </span>
            </div>

            <Link
              href='/account/my-orders'
              className='inline-flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-500/25 transition-all hover:bg-primary-600'
            >
              View My Orders Now
              <ArrowRight className='h-4 w-4 text-secondary-300' />
            </Link>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className='relative overflow-hidden rounded-4xl border border-pink-100/80 bg-linear-to-br from-[#FFF8F9] via-white to-[#F4FAF7] shadow-sm'>
          <div className='pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#D9777F]/10 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-[#0F382C]/8 blur-3xl' />

          <div className='relative px-6 py-14 sm:px-10 sm:py-16'>
            <div className='mx-auto flex max-w-2xl flex-col items-center text-center'>
              <span className='mb-5 inline-flex items-center gap-1.5 rounded-full border border-pink-200/80 bg-white/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#D9777F] shadow-xs backdrop-blur-sm'>
                <Sparkles className='h-3.5 w-3.5' />
                Your bag is waiting
              </span>

              <div className='relative mb-6'>
                <div className='absolute inset-0 scale-110 rounded-full bg-[#D9777F]/15 blur-2xl' />
                <div className='relative flex h-24 w-24 items-center justify-center rounded-[1.75rem] border border-pink-100 bg-white shadow-lg shadow-pink-100/60'>
                  <ShoppingBag
                    className='h-11 w-11 text-[#D9777F]'
                    strokeWidth={1.6}
                  />
                </div>
              </div>

              <h2 className='font-serif text-3xl sm:text-4xl font-bold text-[#0F382C]'>
                Nothing in your bag yet
              </h2>
              <p className='mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-gray-600'>
                Start with fresh bouquets, preserved floral cloches, or handmade
                DIY kits. Every piece is crafted to make your next celebration
                feel special.
              </p>

              <div className='mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto'>
                <Link
                  href='/products'
                  className='inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-primary-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-500/25 transition-all hover:bg-primary-600 hover:scale-[1.02] active:scale-[0.98]'
                >
                  Explore Botanical Collection
                  <ArrowRight className='h-4 w-4 text-secondary-300' />
                </Link>
                <Link
                  href='/'
                  className='inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border-2 border-pink-100 bg-white px-7 py-3.5 text-sm font-bold text-[#0F382C] transition-all hover:border-pink-200 hover:bg-pink-50/40'
                >
                  Back to Home
                </Link>
              </div>

              <div className='mt-10 grid w-full max-w-xl grid-cols-1 sm:grid-cols-3 gap-3'>
                {[
                  {
                    href: '/products',
                    icon: Flower2,
                    label: 'Fresh Bouquets',
                    tone: 'bg-rose-50 text-rose-600 border-rose-100',
                  },
                  {
                    href: '/products',
                    icon: Gift,
                    label: 'Gift Arrangements',
                    tone: 'bg-amber-50 text-amber-700 border-amber-100',
                  },
                  {
                    href: '/products',
                    icon: Palette,
                    label: 'DIY Craft Kits',
                    tone: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                  },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${item.tone}`}
                  >
                    <div className='rounded-xl bg-white/80 p-2 shadow-xs'>
                      <item.icon className='h-4 w-4' />
                    </div>
                    <span className='text-xs font-bold leading-tight'>
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Grid Layout: Items (Left) vs Summary & Delivery Form (Right) */
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
          {/* Left Column: Selected Address Location Bar + Items List */}
          <div className='lg:col-span-7 space-y-6'>
            {/* Selected address banner for signed-in users */}
            {isAuthenticated && (
              <div className='p-5 rounded-3xl bg-[#FFF0F2]/80 border border-pink-200/90 shadow-sm space-y-3'>
                <div className='flex items-center justify-between'>
                  <span className='text-xs font-bold text-[#0F382C] uppercase tracking-wider flex items-center gap-1.5'>
                    <MapPin className='w-4 h-4 text-[#D9777F]' /> Deliver To
                  </span>
                  <button
                    type='button'
                    onClick={() => setIsAddressModalOpen(true)}
                    className='text-xs sm:text-sm font-bold text-[#D9777F] hover:underline flex items-center gap-1 cursor-pointer'
                  >
                    <span>Change / Add Address</span>
                    <ChevronRight className='w-4 h-4' />
                  </button>
                </div>

                {selectedAddr ? (
                  <div className='flex items-start gap-3.5 bg-white p-4 rounded-2xl border border-pink-100'>
                    <div className='p-2.5 rounded-xl bg-[#0F382C] text-white shrink-0 mt-0.5'>
                      <IconLabel className='w-4 h-4' />
                    </div>
                    <div className='text-sm space-y-1 min-w-0 flex-1'>
                      <div className='flex items-center gap-2'>
                        <span className='font-bold text-[#0F382C] text-base'>
                          {selectedAddr.label}
                        </span>
                        <span className='text-gray-400'>•</span>
                        <span className='font-semibold text-gray-900 truncate'>
                          {selectedAddr.name}
                        </span>
                      </div>
                      <p className='text-gray-700 leading-relaxed text-xs sm:text-sm line-clamp-1'>
                        {selectedAddr.address}
                      </p>
                      <p className='text-gray-500 text-xs font-medium'>
                        Phone: {selectedAddr.phone}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className='text-sm text-gray-500 flex justify-between items-center'>
                    <span>No address selected yet.</span>
                    <button
                      type='button'
                      onClick={() => setIsAddressModalOpen(true)}
                      className='text-sm font-bold text-[#D9777F] hover:underline'
                    >
                      + Add Address
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Free Shipping Progress Bar */}
            {(() => {
              const remainingForFreeShipping = Math.max(0, freeShippingThreshold - rawSubtotal);
              const progressPercentage = Math.min(100, Math.round((rawSubtotal / freeShippingThreshold) * 100));
              const isUnlocked = rawSubtotal >= freeShippingThreshold;

              return (
                <div className='p-4 sm:p-5 rounded-2xl bg-white border border-pink-100/90 shadow-sm space-y-3'>
                  <div className='flex items-center justify-between text-xs sm:text-sm font-bold'>
                    <div className='flex items-center gap-2'>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isUnlocked ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-pink-50 text-[#D9777F] border border-pink-100'}`}>
                        <Truck className='w-4 h-4' />
                      </div>
                      {isUnlocked ? (
                        <span className='text-emerald-700 font-extrabold'>
                          🎉 You have unlocked <span className='underline decoration-emerald-400 decoration-2 underline-offset-2'>FREE Express Shipping</span>!
                        </span>
                      ) : (
                        <span className='text-gray-800 font-semibold'>
                          Add <span className='text-[#D9777F] font-bold'>{formatCurrency(remainingForFreeShipping)}</span> more for <span className='text-emerald-700 font-bold'>FREE Shipping</span>
                        </span>
                      )}
                    </div>
                    <span className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded-full ${isUnlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-pink-50 text-[#D9777F]'}`}>
                      {progressPercentage}%
                    </span>
                  </div>

                  {/* Progress Bar Track */}
                  <div className='w-full h-2 bg-stone-100 rounded-full overflow-hidden'>
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isUnlocked
                          ? 'bg-linear-to-r from-emerald-400 to-emerald-600'
                          : 'bg-linear-to-r from-[#F48FB1] via-[#D9777F] to-[#E55B6E]'
                        }`}
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Products List */}
            <div className='space-y-3.5'>
              {cart.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className='p-3.5 sm:p-4 rounded-2xl bg-white border border-pink-100/80 shadow-xs flex items-center gap-3.5 group transition-all hover:border-pink-200'
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className='w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-gray-100 shrink-0'
                    />
                  )}

                  <div className='flex-1 min-w-0 space-y-1'>
                    <div className='flex justify-between items-start gap-2'>
                      <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900 truncate'>
                        {item.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(index)}
                        className='text-gray-400 hover:text-red-500 transition-colors p-1 cursor-pointer shrink-0'
                        title='Remove Item'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </div>


                    {item.giftNote && (
                      <p className='text-[11px] text-gray-600 italic bg-pink-50/50 p-2 rounded-lg border border-pink-100/60 leading-relaxed truncate'>
                        Card Note: "{item.giftNote}"
                      </p>
                    )}

                    <div className='flex justify-between items-center pt-1'>
                      <span className='font-serif text-base sm:text-lg font-bold text-[#0F382C]'>
                        {formatCurrency(item.price * item.quantity)}
                      </span>

                      {/* Quantity Controls */}
                      <div className='flex items-center border border-gray-200 rounded-lg bg-gray-50 overflow-hidden'>
                        <button
                          onClick={() => updateQuantity(index, -1)}
                          className='p-1 sm:p-1.5 hover:bg-gray-100 transition-colors text-gray-600 cursor-pointer'
                        >
                          <Minus className='w-3 h-3' />
                        </button>
                        <span className='px-2.5 text-xs font-bold text-gray-900'>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(index, 1)}
                          className='p-1 sm:p-1.5 hover:bg-gray-100 transition-colors text-gray-600 cursor-pointer'
                        >
                          <Plus className='w-3 h-3' />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Order Summary & Clean Date/Submit Form */}
          <div className='lg:col-span-5 space-y-6 sticky top-24'>
            <div className='p-6 sm:p-8 rounded-3xl glass-card border border-white/80 shadow-xl space-y-6'>
              <h2 className='font-serif text-xl font-bold text-[#0F382C] border-b border-gray-100 pb-3'>
                Order Summary
              </h2>

              {/* Coupon Form Component */}
              <CouponForm
                orderAmount={rawSubtotal}
                onApplyDiscount={(amount, code) => {
                  setAppliedDiscountAmount(amount);
                  setAppliedCouponCode(code);
                }}
                onRemoveDiscount={() => {
                  setAppliedDiscountAmount(0);
                  setAppliedCouponCode('');
                }}
              />

              {/* Gift Wrap Luxury Add-on Option */}
              <div
                onClick={() => setIsGiftWrap(!isGiftWrap)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex items-start justify-between gap-3.5 ${isGiftWrap
                  ? 'bg-pink-50/80 border-primary-300 ring-2 ring-primary-200/60 shadow-xs'
                  : 'bg-white/60 border-pink-100 hover:border-pink-200 hover:bg-pink-50/30'
                  }`}
              >
                <div className='flex items-start gap-3 min-w-0'>
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isGiftWrap
                      ? 'bg-primary-500 text-white shadow-xs'
                      : 'bg-primary-50 text-primary-500 border border-primary-100'
                      }`}
                  >
                    <Gift className='w-5 h-5' />
                  </div>
                  <div className='space-y-0.5 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <p className='text-xs sm:text-sm font-bold text-gray-900 leading-none'>
                        Add Gift Wrapping
                      </p>
                      <span className='px-2 py-0.5 rounded-full bg-primary-100/70 text-primary-700 text-[10px] font-bold'>
                        +₹25
                      </span>
                    </div>
                    <p className='text-[11px] text-gray-500 leading-tight'>
                      Signature luxury box packaging, satin ribbon & greeting seal.
                    </p>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${isGiftWrap
                    ? 'bg-primary-500 border-primary-500 text-white'
                    : 'border-gray-300 bg-white'
                    }`}
                >
                  {isGiftWrap && <CheckCircle2 className='w-3.5 h-3.5' />}
                </div>
              </div>

              <div className='space-y-3 text-sm text-gray-600 pt-2 border-t border-gray-100'>
                <div className='flex justify-between'>
                  <span>Items Subtotal ({totalItems})</span>
                  <span className='font-semibold text-gray-900'>
                    {formatCurrency(rawSubtotal)}
                  </span>
                </div>

                {appliedDiscountAmount > 0 && (
                  <div className='flex justify-between text-emerald-700 font-semibold'>
                    <span>Promo Discount ({appliedCouponCode})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}

                {/* Gift Wrap Row */}
                {isGiftWrap && (
                  <div className='flex justify-between text-primary-700 font-semibold'>
                    <span className='flex items-center gap-1.5'>
                      <Gift className='w-4 h-4 text-primary-500' /> Luxury Gift Wrap
                    </span>
                    <span>+{formatCurrency(25)}</span>
                  </div>
                )}

                {/* Dynamic DB Store Settings Delivery Fee */}
                <div className='flex justify-between items-center'>
                  <span className='flex items-center gap-1.5'>
                    <Truck className='w-4 h-4 text-gray-400' /> Delivery Fee
                  </span>
                  {isFreeShipping ? (
                    <span className='text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100'>
                      FREE (Orders over {formatCurrency(freeShippingThreshold)})
                    </span>
                  ) : (
                    <span className='font-semibold text-gray-900'>
                      {formatCurrency(standardShippingFee)}
                    </span>
                  )}
                </div>

                <div className='flex justify-between pt-3.5 border-t border-gray-100 text-lg font-bold text-[#0F382C]'>
                  <span>Total Amount</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              {/* Checkout form */}
              {isAuthenticated ? (
                <CheckoutForm
                  totalAmount={totalAmount}
                  onSubmit={handleCheckoutSubmit}
                  isLoading={
                    createOrderMutation.isPending || isProcessingRazorpay
                  }
                />
              ) : (
                <GuestCheckoutForm
                  totalAmount={totalAmount}
                  onSubmit={handleGuestCheckoutSubmit}
                  isLoading={
                    guestCheckoutMutation.isPending || isProcessingRazorpay
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Address Selector & Creation Popup Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        selectedAddressId={selectedAddressId}
        onSelectAddress={(id) => setSelectedAddressId(id)}
      />
    </div>
  );
}
