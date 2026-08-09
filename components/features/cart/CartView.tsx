'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useAddresses } from '@/hooks/useAddresses';
import { useStoreSettings } from '@/hooks/useSettings';
import { formatCurrency } from '@/lib/utils';
import { CheckoutFormData } from '@/server/schemas';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Truck,
  MapPin,
  Home,
  Briefcase,
  ChevronRight,
} from 'lucide-react';
import AddressModal from '@/components/features/cart/AddressModal';
import CheckoutForm from '@/components/forms/CheckoutForm';
import CouponForm from '@/components/forms/CouponForm';
import confetti from 'canvas-confetti';

export default function CartView() {
  const { cart, removeFromCart, updateQuantity, clearCart, fetchUserCart } = useCartStore();
  const { data: addresses = [] } = useAddresses();
  const { data: storeSettings } = useStoreSettings();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  useEffect(() => {
    fetchUserCart();
  }, [fetchUserCart]);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  // Discount State from Promo Coupon Code
  const [appliedDiscountPercent, setAppliedDiscountPercent] = useState<number>(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');

  const selectedAddr = addresses.find((a: any) => a.id === selectedAddressId) || addresses[0];

  // Dynamic Shipping Fee Calculation based on Store Settings in DB
  const rawSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const freeShippingThreshold = storeSettings?.freeShippingMinAmount ?? 999;
  const standardShippingFee = storeSettings?.standardShippingFee ?? 99;
  const isFreeShipping = rawSubtotal >= freeShippingThreshold || rawSubtotal === 0;
  const shippingFee = isFreeShipping ? 0 : standardShippingFee;

  const discountAmount = Math.round((rawSubtotal * appliedDiscountPercent) / 100);
  const totalAmount = Math.max(0, rawSubtotal - discountAmount + shippingFee);

  const handleCheckoutSubmit = (data: CheckoutFormData) => {
    if (!selectedAddr) {
      setIsAddressModalOpen(true);
      return;
    }

    clearCart();

    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#D9777F', '#0F382C', '#D4AF37', '#FFF0F2'],
      });
    } catch {}

    setCreatedOrderId(`ORD-${Date.now().toString().slice(-6)}`);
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

      {createdOrderId ? (
        /* Success Screen */
        <div className='max-w-md mx-auto text-center p-8 sm:p-10 rounded-3xl bg-white border border-pink-100 shadow-xl space-y-6 animate-in zoom-in-95 duration-300'>
          <div className='w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50/50'>
            <CheckCircle2 className='w-8 h-8' />
          </div>
          <div className='space-y-2'>
            <h2 className='font-serif text-2xl font-bold text-[#0F382C]'>
              Order Confirmed!
            </h2>
            <p className='text-xs font-bold text-[#D9777F] uppercase tracking-wider'>
              Order Reference #{createdOrderId}
            </p>
            <p className='text-xs text-gray-600 leading-relaxed pt-1'>
              Thank you for shopping with Blossom & DIY. Your handcrafted arrangement will be prepared with extreme care.
            </p>
          </div>
          <Link
            href='/'
            className='w-full py-3.5 rounded-2xl bg-[#0F382C] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#1E5041] transition-all block shadow-md'
          >
            Back to Home
          </Link>
        </div>
      ) : cart.length === 0 ? (
        /* Empty State */
        <div className='text-center py-16 space-y-4 max-w-md mx-auto'>
          <div className='w-20 h-20 rounded-full bg-pink-50 text-[#D9777F] flex items-center justify-center mx-auto shadow-inner'>
            <ShoppingBag className='w-10 h-10' />
          </div>
          <h2 className='font-serif text-2xl font-bold text-gray-800'>
            Your bag is empty
          </h2>
          <p className='text-sm text-gray-500 max-w-xs mx-auto'>
            Discover our fresh flower bouquets, preserved floral cloches, and handmade DIY craft kits.
          </p>
          <Link
            href='/'
            className='inline-flex items-center gap-2 px-8 py-4 rounded-full btn-primary text-sm font-bold shadow-md mt-2'
          >
            Explore Botanical Collection
          </Link>
        </div>
      ) : (
        /* Grid Layout: Items (Left) vs Summary & Delivery Form (Right) */
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
          {/* Left Column: Selected Address Location Bar + Items List */}
          <div className='lg:col-span-7 space-y-6'>
            {/* Single Source of Truth Address Banner */}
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
                      <span className='font-bold text-[#0F382C] text-base'>{selectedAddr.label}</span>
                      <span className='text-gray-400'>•</span>
                      <span className='font-semibold text-gray-900 truncate'>{selectedAddr.name}</span>
                    </div>
                    <p className='text-gray-700 leading-relaxed text-xs sm:text-sm line-clamp-1'>{selectedAddr.address}</p>
                    <p className='text-gray-500 text-xs font-medium'>Phone: {selectedAddr.phone}</p>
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

                    <p className='text-[11px] sm:text-xs text-[#D9777F] font-semibold'>
                      Ribbon Color:{' '}
                      <span className='text-gray-600 font-normal'>
                        {item.ribbon}
                      </span>
                    </p>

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
                onApplyDiscount={(percent, code) => {
                  setAppliedDiscountPercent(percent);
                  setAppliedCouponCode(code);
                }}
                onRemoveDiscount={() => {
                  setAppliedDiscountPercent(0);
                  setAppliedCouponCode('');
                }}
              />

              <div className='space-y-3 text-sm text-gray-600 pt-2 border-t border-gray-100'>
                <div className='flex justify-between'>
                  <span>Items Subtotal ({totalItems})</span>
                  <span className='font-semibold text-gray-900'>
                    {formatCurrency(rawSubtotal)}
                  </span>
                </div>

                {appliedDiscountPercent > 0 && (
                  <div className='flex justify-between text-emerald-700 font-semibold'>
                    <span>Promo Discount ({appliedCouponCode})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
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

              {/* Clean Checkout Form Component */}
              <CheckoutForm
                totalAmount={totalAmount}
                onSubmit={handleCheckoutSubmit}
              />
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
