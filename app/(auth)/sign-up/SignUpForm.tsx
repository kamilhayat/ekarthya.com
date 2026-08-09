'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, SignUpFormData } from '@/server/schemas';
import { User as UserIcon, Mail, Lock, ArrowRight } from 'lucide-react';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';
import { createUser } from '@/server/actions';
import { toast } from 'sonner';

interface SignUpFormProps {
  onSuccess?: () => void;
}

export default function SignUpForm({ onSuccess }: SignUpFormProps) {
  const router = useRouter();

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
      });

      toast.success(`Welcome ${newUser.name}! Account created successfully.`);

      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/sign-in');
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
