'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  guestCheckoutFormSchema,
  GuestCheckoutFormData,
} from '@/server/schemas/guestCheckout.schema';
import { usePincodeLookup } from '@/hooks/usePincodeLookup';
import { formatCurrency } from '@/lib/utils';
import { getSignInUrl } from '@/lib/authRedirect';
import {
  User,
  Mail,
  MapPin,
  Hash,
  Home,
  Briefcase,
  Calendar,
  ShieldCheck,
  Banknote,
  CreditCard,
  MessageSquare,
} from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import PrimaryTextarea from '@/components/forms/PrimaryTextarea';
import PhoneInput from '@/components/forms/PhoneInput';
import StateSelect from '@/components/forms/StateSelect';
import SubmitButton from '@/components/misc/SubmitButton';

interface GuestCheckoutFormProps {
  totalAmount: number;
  onSubmit: (data: GuestCheckoutFormData) => void;
  isLoading?: boolean;
}

const LABEL_OPTIONS = [
  { id: 'Home', title: 'Home', icon: Home },
  { id: 'Work', title: 'Work', icon: Briefcase },
  { id: 'Other', title: 'Other', icon: MapPin },
] as const;

export default function GuestCheckoutForm({
  totalAmount,
  onSubmit,
  isLoading = false,
}: GuestCheckoutFormProps) {
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting, errors },
  } = useForm<GuestCheckoutFormData>({
    resolver: zodResolver(guestCheckoutFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      pincode: '',
      state: '',
      label: 'Home',
      deliveryDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cod',
      customNote: '',
    },
  });

  const selectedLabel = watch('label');
  const watchedPincode = watch('pincode');
  const paymentMethod = watch('paymentMethod');

  const handleStateDetected = useCallback(
    (detectedState: string) => {
      setValue('state', detectedState, { shouldValidate: true });
    },
    [setValue],
  );

  usePincodeLookup(watchedPincode, handleStateDetected);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 pt-2'>
      <div className='rounded-2xl border border-pink-100 bg-pink-50/50 px-4 py-3'>
        <p className='text-xs leading-relaxed text-gray-600'>
          Checkout as guest — we&apos;ll create an account with your email so you
          can track this order. Login details will be emailed to you.
        </p>
        <p className='mt-2 text-xs text-gray-500'>
          Already have an account?{' '}
          <Link
            href={getSignInUrl('/cart')}
            className='font-bold text-[#D9777F] hover:underline'
          >
            Sign in
          </Link>
        </p>
      </div>

      <PrimaryInput
        control={control}
        name='name'
        label='Full Name'
        icon={User}
        required
        placeholder='e.g. Ananya Sharma'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <PhoneInput control={control} name='phone' label='Phone Number' required />
        <PrimaryInput
          control={control}
          name='email'
          label='Email Address'
          icon={Mail}
          type='email'
          required
          placeholder='ananya@gmail.com'
        />
      </div>

      <PrimaryTextarea
        control={control}
        name='address'
        label='Shipping Address'
        icon={MapPin}
        required
        rows={2}
        placeholder='Flat / House No., Building Name, Street, City, Area'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <PrimaryInput
          control={control}
          name='pincode'
          label='Pincode'
          icon={Hash}
          required
          maxLength={6}
          placeholder='110017'
        />
        <StateSelect control={control} name='state' label='State' required />
      </div>

      <div className='space-y-1.5'>
        <label className='text-xs font-semibold text-gray-800 block'>
          Save Address As <span className='text-red-500'>*</span>
        </label>
        <div className='grid grid-cols-3 gap-2.5'>
          {LABEL_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedLabel === opt.id;

            return (
              <button
                key={opt.id}
                type='button'
                onClick={() => setValue('label', opt.id)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F382C] text-white border-[#0F382C] shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-[#D9777F]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${isSelected ? 'text-secondary-500' : 'text-gray-400'}`}
                />
                <span>{opt.title}</span>
              </button>
            );
          })}
        </div>
        {errors.label && (
          <p className='text-xs text-red-500 font-medium pt-0.5'>
            {errors.label.message}
          </p>
        )}
      </div>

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
                <input type='radio' value='online' disabled className='sr-only' />
                <div className='p-2 rounded-lg bg-gray-300 text-white shrink-0'>
                  <CreditCard className='w-4 h-4' />
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-bold text-gray-700'>Online Payment</p>
                  <p className='text-xs text-gray-500'>Coming soon</p>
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
            : `Place Order (${formatCurrency(totalAmount)})`
        }
        isLoading={isSubmitting || isLoading}
        icon={ShieldCheck}
      />
    </form>
  );
}
