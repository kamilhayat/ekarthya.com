'use client';

import { signIn } from 'next-auth/react';
import { FcGoogle } from 'react-icons/fc';

interface GoogleSignInButtonProps {
  label?: string;
  callbackUrl?: string;
}

export default function GoogleSignInButton({
  label = 'Continue with Google',
  callbackUrl = '/',
}: GoogleSignInButtonProps) {
  return (
    <button
      type='button'
      onClick={() => signIn('google', { callbackUrl })}
      className='w-full py-3 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-all font-semibold text-xs text-gray-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm'
    >
      <FcGoogle className='w-4 h-4' />
      <span>{label}</span>
    </button>
  );
}
