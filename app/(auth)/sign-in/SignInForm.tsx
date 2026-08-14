'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '@/server/schemas';
import { signIn, getSession } from 'next-auth/react';
import { parseSessionUser } from '@/hooks/useCurrentUser';
import { resolvePostAuthRedirect } from '@/lib/authRedirect';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';
import { toast } from 'sonner';

import TurnstileWidget from '@/components/misc/TurnstileWidget';
import { useState } from 'react';

interface SignInFormProps {
  onSuccess?: () => void;
  callbackUrl?: string;
}

export default function SignInForm({
  onSuccess,
  callbackUrl = '/',
}: SignInFormProps) {
  const router = useRouter();
  const [turnstileToken, setTurnstileToken] = useState<string>('');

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

  const handleSignInSubmit = async (data: LoginFormData) => {
    try {
      const res = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error('Invalid email or password');
      } else {
        toast.success('Welcome back! Signed in successfully.');

        if (onSuccess) {
          onSuccess();
        } else {
          const session = await getSession();
          const user = parseSessionUser(session);
          const destination = resolvePostAuthRedirect(callbackUrl, user?.role);

          router.push(destination);
          router.refresh();
        }
      }
    } catch (err: any) {
      toast.error('Failed to sign in. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleSignInSubmit)} className='space-y-4'>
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
            href='/forgot-password'
            className='text-xs font-semibold text-[#D9777F] hover:underline'
          >
            Forgot Password?
          </Link>
        </div>
      </div>

      <TurnstileWidget
        onSuccess={(token) => setTurnstileToken(token)}
        onExpire={() => setTurnstileToken('')}
      />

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
