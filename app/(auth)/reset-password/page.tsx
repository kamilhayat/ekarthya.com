import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { validatePasswordResetToken } from '@/server/actions/password.action';
import ResetPasswordForm from './ResetPasswordForm';

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = params.token?.trim();

  if (!token) {
    redirect('/forgot-password');
  }

  const { valid } = await validatePasswordResetToken(token);

  if (!valid) {
    return (
      <div className='min-h-[85vh] flex items-center justify-center p-4 sm:p-6'>
        <div className='w-full max-w-md bg-white rounded-4xl shadow-2xl border border-primary-100 p-8 sm:p-10 space-y-5 text-center'>
          <h1 className='font-serif text-2xl font-bold text-primary-700'>
            Link Expired
          </h1>
          <p className='text-sm text-gray-500 leading-relaxed'>
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <Link
            href='/forgot-password'
            className='inline-flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-6 py-3 text-sm font-bold text-white hover:bg-primary-600 transition-colors'
          >
            Request New Link
          </Link>
          <div>
            <Link
              href='/sign-in'
              className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-600 transition-colors'
            >
              <ArrowLeft className='w-4 h-4' />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}
