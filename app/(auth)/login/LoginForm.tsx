'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { LoginFormData, loginSchema } from '@/server/schemas';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';

interface LoginFormProps {
  onSuccess?: () => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleLoginSubmit = async (data: LoginFormData) => {
    try {
      toast.success(`Welcome back! Logged in as ${data.email}`);
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error('Failed to log in. Please check your credentials.');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleLoginSubmit)} className='space-y-4'>
      <PrimaryInput
        control={control}
        name='email'
        label='Email Address'
        icon={Mail}
        type='email'
        required
        placeholder='ananya@gmail.com'
      />

      <div className='space-y-1'>
        <PrimaryInput
          control={control}
          name='password'
          label='Password'
          icon={Lock}
          type='password'
          required
          placeholder='••••••••'
        />
        <div className='flex justify-end pt-1'>
          <Link
            href='#'
            className='text-xs font-semibold text-[#D9777F] hover:underline'
          >
            Forgot Password?
          </Link>
        </div>
      </div>

      <div className='pt-2'>
        <SubmitButton
          text='Sign In to Account'
          isLoading={isSubmitting}
          icon={ArrowRight}
        />
      </div>
    </form>
  );
}
