'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ticket, X, Percent, DollarSign, Hash } from 'lucide-react';
import {
  PrimaryInput,
  PrimarySelect,
  PrimaryToggle,
  PrimaryDatePicker,
} from '@/components/forms';
import SubmitButton from '@/components/misc/SubmitButton';
import { couponSchema, CouponFormData } from '@/server/schemas';
import {
  useCreateCoupon,
  useUpdateCoupon,
  CouponRecord,
} from '@/hooks/useCoupons';

export interface CouponFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCoupon?: CouponRecord | null;
}

export default function CouponFormModal({
  isOpen,
  onClose,
  editingCoupon,
}: CouponFormModalProps) {
  const createCouponMutation = useCreateCoupon();
  const updateCouponMutation = useUpdateCoupon();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      discountType: 'percentage',
      discountValue: 0,
      minOrderAmount: 0,
      maxDiscountAmount: undefined,
      usageLimit: undefined,
      expiryDate: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (editingCoupon) {
      reset({
        code: editingCoupon.code,
        discountType: editingCoupon.discountType,
        discountValue: editingCoupon.discountValue,
        minOrderAmount: editingCoupon.minOrderAmount || 0,
        maxDiscountAmount: editingCoupon.maxDiscountAmount,
        usageLimit: editingCoupon.usageLimit,
        expiryDate: editingCoupon.expiryDate
          ? new Date(editingCoupon.expiryDate).toISOString().split('T')[0]
          : '',
        isActive: editingCoupon.isActive,
      });
    } else {
      reset({
        code: '',
        discountType: 'percentage',
        discountValue: 0,
        minOrderAmount: 0,
        maxDiscountAmount: undefined,
        usageLimit: undefined,
        expiryDate: '',
        isActive: true,
      });
    }
  }, [editingCoupon, isOpen, reset]);

  if (!isOpen) return null;

  const onSubmit = (data: CouponFormData) => {
    if (editingCoupon) {
      updateCouponMutation.mutate(
        { id: editingCoupon._id, data },
        {
          onSuccess: () => onClose(),
        },
      );
    } else {
      createCouponMutation.mutate(data, {
        onSuccess: () => onClose(),
      });
    }
  };

  const isPending =
    createCouponMutation.isPending ||
    updateCouponMutation.isPending ||
    isSubmitting;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150'>
      <div className='bg-white rounded-3xl border border-primary-100 shadow-2xl w-full max-w-md p-6 space-y-5 relative'>
        {/* Header */}
        <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
          <div className='flex items-center gap-2 text-primary-700'>
            <Ticket className='w-5 h-5 text-secondary-400' />
            <h3 className='font-serif text-lg font-bold'>
              {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
            </h3>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 text-xs font-medium'>
          <PrimaryInput<CouponFormData>
            control={control}
            name='code'
            label='Coupon Code'
            icon={Ticket}
            required
            placeholder='e.g. BLOSSOM20'
            className='uppercase font-mono font-bold tracking-wider'
          />

          <div className='grid grid-cols-2 gap-3'>
            <PrimarySelect<CouponFormData>
              control={control}
              name='discountType'
              label='Discount Type'
              icon={Percent}
              required
              options={[
                { label: 'Percentage (%)', value: 'percentage' },
                { label: 'Fixed Amount (₹)', value: 'fixed' },
              ]}
            />

            <PrimaryInput<CouponFormData>
              control={control}
              name='discountValue'
              label='Discount Value'
              icon={DollarSign}
              type='number'
              required
              placeholder='e.g. 20'
            />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <PrimaryInput<CouponFormData>
              control={control}
              name='minOrderAmount'
              label='Min Order Amount (₹)'
              type='number'
              placeholder='0'
            />

            <PrimaryInput<CouponFormData>
              control={control}
              name='maxDiscountAmount'
              label='Max Discount (₹)'
              type='number'
              placeholder='Optional'
            />
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <PrimaryInput<CouponFormData>
              control={control}
              name='usageLimit'
              label='Usage Limit'
              icon={Hash}
              type='number'
              placeholder='e.g. 100 (Optional)'
            />

            <PrimaryDatePicker<CouponFormData>
              control={control}
              name='expiryDate'
              label='Expiration Date'
            />
          </div>

          {/* Active Toggle */}
          <PrimaryToggle<CouponFormData>
            control={control}
            name='isActive'
            label='Active Status'
          />

          {/* Synchronized Footer Action Buttons */}
          <div className='flex items-center justify-end gap-2.5 pt-4 border-t border-gray-100'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer'
            >
              Cancel
            </button>
            <SubmitButton
              isLoading={isPending}
              text={editingCoupon ? 'Save Changes' : 'Create Coupon'}
              className='w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-primary-500 text-white hover:bg-primary-600 shadow-xs'
            />
          </div>
        </form>
      </div>
    </div>
  );
}
