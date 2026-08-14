'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  forgotPasswordSchema,
  ForgotPasswordFormData,
} from '@/server/schemas/password.schema';
import { requestPasswordReset } from '@/server/actions/password.action';
import { Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';
import { toast } from 'sonner';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      const result = await requestPasswordReset(data.email);
      toast.success(result?.message || 'Check your email for reset instructions.');
      router.push('/sign-in');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send reset email. Please try again.');
    }
  };

  return (
    <div className='min-h-[85vh] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden'>
      <div className='absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-200/30 blur-3xl pointer-events-none' />
      <div className='absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-secondary-200/20 blur-3xl pointer-events-none' />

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
          <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
            Forgot Password?
          </h1>
          <p className='text-xs text-gray-500 font-medium leading-relaxed'>
            Enter your email address and we&apos;ll send you a secure link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <PrimaryInput
            control={control}
            name='email'
            label='Email Address'
            icon={Mail}
            type='email'
            required
            placeholder='ananya@gmail.com'
          />

          <SubmitButton
            text='Send Reset Link'
            isLoading={isSubmitting}
            icon={ArrowRight}
          />
        </form>
      </motion.div>
    </div>
  );
}
