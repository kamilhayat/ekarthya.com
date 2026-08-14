'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, SignUpFormData } from '@/server/schemas';
import { signIn, getSession } from 'next-auth/react';
import { User as UserIcon, Mail, Lock, ArrowRight } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';
import { createUser } from '@/server/actions';
import { parseSessionUser } from '@/hooks/useCurrentUser';
import { resolvePostAuthRedirect, getSignInUrl } from '@/lib/authRedirect';
import { toast } from 'sonner';

import TurnstileWidget from '@/components/misc/TurnstileWidget';
import { useState } from 'react';

interface SignUpFormProps {
  onSuccess?: () => void;
  callbackUrl?: string;
}

export default function SignUpForm({
  onSuccess,
  callbackUrl = '/',
}: SignUpFormProps) {
  const router = useRouter();
  const [turnstileToken, setTurnstileToken] = useState<string>('');

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const handleSignUpSubmit = async (data: SignUpFormData) => {
    try {
      const newUser = await createUser({
        name: data.name,
        email: data.email,
        password: data.password,
        turnstileToken,
      });

      toast.success(`Welcome ${newUser.name}! Your account is ready.`);

      const res = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error('Account created, but sign-in failed. Please sign in manually.');
        router.push(getSignInUrl(callbackUrl));
        return;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        const session = await getSession();
        const user = parseSessionUser(session);
        const destination = resolvePostAuthRedirect(callbackUrl, user?.role);

        router.push(destination);
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create account. Email may already be in use.');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleSignUpSubmit)} className='space-y-3.5'>
      <PrimaryInput
        control={control}
        name='name'
        label='Full Name'
        icon={UserIcon}
        required
        placeholder='e.g. Ananya Sharma'
      />

      <PrimaryInput
        control={control}
        name='email'
        label='Email Address'
        icon={Mail}
        type='email'
        required
        placeholder='ananya@gmail.com'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <PrimaryInput
          control={control}
          name='password'
          label='Password'
          icon={Lock}
          type='password'
          required
          placeholder='••••••••'
        />

        <PrimaryInput
          control={control}
          name='confirmPassword'
          label='Confirm Password'
          icon={Lock}
          type='password'
          required
          placeholder='••••••••'
        />
      </div>

      <TurnstileWidget
        onSuccess={(token) => setTurnstileToken(token)}
        onExpire={() => setTurnstileToken('')}
      />

      <div className='pt-2'>
        <SubmitButton
          text='Create Account'
          isLoading={isSubmitting}
          icon={ArrowRight}
        />
      </div>
    </form>
  );
}
