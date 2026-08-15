'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, CheckoutFormData } from '@/server/schemas';
import { formatCurrency } from '@/lib/utils';
import { Calendar, ShieldCheck, Banknote, CreditCard, MessageSquare } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import SubmitButton from '@/components/misc/SubmitButton';

interface CheckoutFormProps {
  totalAmount: number;
  onSubmit: (data: CheckoutFormData) => void;
  isLoading?: boolean;
}

export default function CheckoutForm({
  totalAmount,
  onSubmit,
  isLoading = false,
}: CheckoutFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cod',
      customNote: '',
    },
  });

  const paymentMethod = watch('paymentMethod');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 pt-2'>
      <PrimaryInput
        control={control}
        name='deliveryDate'
        label='Preferred Delivery Date'
        icon={Calendar}
        type='date'
      />

      <PrimaryTextarea
        control={control}
        name='customNote'
        label='Order Notes & Delivery Instructions (Optional)'
        icon={MessageSquare}
        placeholder='e.g. write a custom card message...'
        rows={2}
        maxLength={500}
      />

      <div className='space-y-2'>
        <label className='text-xs font-bold text-gray-800 uppercase tracking-wider'>
          Payment Method
        </label>
        <Controller
          control={control}
          name='paymentMethod'
          render={({ field }) => (
            <div className='space-y-2'>
              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  field.value === 'cod'
                    ? 'border-[#0F382C] bg-emerald-50/40'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type='radio'
                  value='cod'
                  checked={field.value === 'cod'}
                  onChange={() => field.onChange('cod')}
                  className='sr-only'
                />
                <div className='p-2 rounded-lg bg-[#0F382C] text-white shrink-0'>
                  <Banknote className='w-4 h-4' />
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-bold text-gray-900'>Cash on Delivery</p>
                  <p className='text-xs text-gray-500'>Pay when your order arrives</p>
                </div>
              </label>

              <label
                className='flex items-center gap-3 p-3.5 rounded-xl border-2 border-gray-200 bg-gray-50/80 opacity-70 cursor-not-allowed'
                title='Online payment coming soon'
              >
                <input
                  type='radio'
                  value='online'
                  disabled
                  className='sr-only'
                />
                <div className='p-2 rounded-lg bg-gray-300 text-white shrink-0'>
                  <CreditCard className='w-4 h-4' />
                </div>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2'>
                    <p className='text-sm font-bold text-gray-700'>Online Payment</p>
                    <span className='px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold uppercase'>
                      Coming Soon
                    </span>
                  </div>
                  <p className='text-xs text-gray-500'>UPI, cards & wallets — gateway coming soon</p>
                </div>
              </label>
            </div>
          )}
        />
      </div>

      <SubmitButton
        text={
          paymentMethod === 'cod'
            ? `Place COD Order (${formatCurrency(totalAmount)})`
            : `Place Order & Track (${formatCurrency(totalAmount)})`
        }
        isLoading={isSubmitting || isLoading}
        icon={ShieldCheck}
      />
    </form>
  );
}
