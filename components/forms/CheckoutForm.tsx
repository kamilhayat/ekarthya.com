'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, CheckoutFormData } from '@/server/schemas';
import { formatCurrency } from '@/lib/utils';
import { Calendar, ShieldCheck } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';

interface CheckoutFormProps {
  totalAmount: number;
  onSubmit: (data: CheckoutFormData) => void;
}

export default function CheckoutForm({
  totalAmount,
  onSubmit,
}: CheckoutFormProps) {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryDate: new Date().toISOString().split('T')[0],
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 pt-2'>
      {/* Preferred Delivery Date Selector */}
      <PrimaryInput
        control={control}
        name='deliveryDate'
        label='Preferred Delivery Date'
        icon={Calendar}
        type='date'
      />

      {/* Submit Button */}
      <SubmitButton
        text={`Place Order & Track (${formatCurrency(totalAmount)})`}
        isLoading={isSubmitting}
        icon={ShieldCheck}
      />
    </form>
  );
}
