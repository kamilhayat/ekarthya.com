'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  resetPasswordSchema,
  ResetPasswordFormData,
} from '@/server/schemas/password.schema';
import { resetPassword } from '@/server/actions/password.action';
import { Lock, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';
import { toast } from 'sonner';

interface ResetPasswordFormProps {
  token: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      const result = await resetPassword(data);
      toast.success(result?.message || 'Password reset successfully.');
      router.push('/sign-in');
    } catch (err: any) {
      toast.error(err.message || 'Failed to reset password. Please try again.');
    }
  };

  return (
    <div className='min-h-[85vh] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden'>
      <div className='absolute -top-24 -left-24 w-96 h-96 rounded-full bg-secondary-200/30 blur-3xl pointer-events-none' />
      <div className='absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-primary-200/20 blur-3xl pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className='relative w-full max-w-md bg-white rounded-4xl shadow-2xl border border-primary-100 p-8 sm:p-10 space-y-6 z-10'
      >
        <Link
          href='/sign-in'
          className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-600 transition-colors'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to Sign In
        </Link>

        <div className='space-y-1.5'>
          <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100'>
            <ShieldCheck className='w-3.5 h-3.5' />
            Secure Reset
          </div>
          <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
            Set a New Password
          </h1>
          <p className='text-xs text-gray-500 font-medium leading-relaxed'>
            Choose a strong new password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <input type='hidden' {...register('token')} />

          <PrimaryInput
            control={control}
            name='password'
            label='New Password'
            icon={Lock}
            type='password'
            required
            placeholder='••••••••'
          />

          <PrimaryInput
            control={control}
            name='confirmPassword'
            label='Confirm New Password'
            icon={Lock}
            type='password'
            required
            placeholder='••••••••'
          />

          <SubmitButton
            text='Update Password'
            isLoading={isSubmitting}
            icon={ArrowRight}
          />
        </form>
      </motion.div>
    </div>
  );
}
