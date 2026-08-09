'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { couponApplySchema, CouponApplyFormData } from '@/server/schemas/coupon.schema';
import { Tag, Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { validateCouponByCode } from '@/server/actions/coupon.action';

interface CouponFormProps {
  orderAmount?: number;
  onApplyDiscount?: (discountPercent: number, code: string) => void;
  onRemoveDiscount?: () => void;
}

export default function CouponForm({
  orderAmount = 0,
  onApplyDiscount,
  onRemoveDiscount,
}: CouponFormProps) {
  const [isValidating, setIsValidating] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CouponApplyFormData>({
    resolver: zodResolver(couponApplySchema),
    defaultValues: {
      code: '',
    },
  });

  const handleApplyCoupon = async (data: CouponApplyFormData) => {
    const codeUpper = data.code ? data.code.trim().toUpperCase() : '';
    if (!codeUpper) {
      setError('code', { type: 'manual', message: 'Please enter a coupon code' });
      return;
    }

    setIsValidating(true);

    try {
      const res = await validateCouponByCode(codeUpper, orderAmount);

      if (res && (res as any).error) {
        const errorMsg = (res as any).error || 'Invalid promo code';
        setError('code', { type: 'manual', message: errorMsg });
        toast.error(errorMsg);
        return;
      }

      if (res?.success && res.data) {
        const coupon = res.data;
        const discount = coupon.discountValue || 0;

        setAppliedCoupon({ code: coupon.code, discountPercent: discount });
        toast.success(`Coupon "${coupon.code}" applied! Saved ${discount}% off`);

        if (onApplyDiscount) {
          onApplyDiscount(discount, coupon.code);
        }
      } else {
        const errorMsg = (res as any)?.message || 'Invalid or expired promo code';
        setError('code', { type: 'manual', message: errorMsg });
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const msg = err.message || 'Invalid or expired promo code';
      setError('code', { type: 'manual', message: msg });
      toast.error(msg);
    } finally {
      setIsValidating(false);
    }
  };

  const handleRemove = () => {
    if (appliedCoupon) {
      toast.info(`Coupon "${appliedCoupon.code}" removed`);
    }
    setAppliedCoupon(null);
    reset();
    if (onRemoveDiscount) {
      onRemoveDiscount();
    }
  };

  return (
    <div className='space-y-2 pt-1'>
      {appliedCoupon ? (
        /* Applied Coupon Badge Pill */
        <div className='p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs transition-all'>
          <div className='flex items-center gap-2'>
            <div className='p-1.5 rounded-lg bg-emerald-700 text-white'>
              <Check className='w-3.5 h-3.5' />
            </div>
            <div>
              <div className='flex items-center gap-1.5 font-bold text-emerald-900'>
                <span>{appliedCoupon.code}</span>
                <span className='px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]'>
                  {appliedCoupon.discountPercent}% OFF
                </span>
              </div>
              <p className='text-[11px] text-emerald-700 font-medium'>
                Discount applied to order subtotal
              </p>
            </div>
          </div>

          <button
            type='button'
            onClick={handleRemove}
            className='p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer'
            title='Remove coupon'
          >
            <X className='w-4 h-4' />
          </button>
        </div>
      ) : (
        /* Coupon Input Form */
        <form onSubmit={handleSubmit(handleApplyCoupon)} className='space-y-1.5'>
          <div className='flex items-center justify-between text-xs font-semibold text-gray-700'>
            <span className='flex items-center gap-1 text-[#0F382C]'>
              <Tag className='w-3.5 h-3.5 text-[#D9777F]' /> Promo / Gift Code
            </span>
          </div>

          <div className='flex items-center gap-2'>
            <div className='relative flex-1'>
              <input
                {...register('code')}
                type='text'
                disabled={isValidating}
                placeholder='Enter promo code'
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs uppercase font-mono tracking-wider bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.code
                    ? 'border-red-300 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-[#D9777F]'
                }`}
              />
            </div>
            <button
              type='submit'
              disabled={isValidating}
              className='px-4 py-2.5 rounded-xl bg-[#0F382C] text-white hover:bg-[#1E5041] transition-colors text-xs font-bold shadow-sm cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1.5'
            >
              {isValidating && <Loader2 className='w-3.5 h-3.5 animate-spin' />}
              <span>{isValidating ? 'Checking...' : 'Apply'}</span>
            </button>
          </div>

          {errors.code && (
            <p className='text-[11px] text-red-500 font-medium pt-0.5'>
              {errors.code.message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
