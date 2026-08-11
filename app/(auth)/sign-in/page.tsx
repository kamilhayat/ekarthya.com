'use client';

import Link from 'next/link';
import { Sparkles, Flower2, Truck, Gift } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook } from 'react-icons/fa';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import SignInForm from './SignInForm';

export default function SignInPage() {
  return (
    <div className='min-h-[85vh] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden'>
      <div className='absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-200/30 blur-3xl pointer-events-none' />
      <div className='absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-secondary-200/20 blur-3xl pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className='relative w-full max-w-4xl bg-white rounded-4xl shadow-2xl border border-primary-100 grid grid-cols-1 md:grid-cols-12 overflow-hidden z-10'
      >
        {/* Left Panel */}
        <div className='md:col-span-5 bg-linear-to-br from-primary-600 via-primary-500 to-primary-700 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden'>
          <div className='absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] bg-size-[20px_20px] pointer-events-none' />

          <div className='relative z-10 space-y-6'>
            <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-xs font-semibold text-secondary-300 border border-white/20'>
              <Sparkles className='w-3.5 h-3.5 text-secondary-300' /> Welcome Back
            </div>

            <div className='space-y-3'>
              <h2 className='font-serif text-3xl sm:text-4xl font-bold leading-tight'>
                Every Flower Tells A Story.
              </h2>
              <p className='text-xs sm:text-sm text-primary-100/80 leading-relaxed font-light'>
                Sign in to access your saved botanical bouquets, customized satin ribbon preferences, and live order tracking.
              </p>
            </div>

            <div className='space-y-3 pt-4 border-t border-white/10 text-xs sm:text-sm font-medium text-primary-50'>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/10 text-secondary-300'>
                  <Flower2 className='w-4 h-4' />
                </div>
                <span>Fresh Handpicked Botanical Blooms</span>
              </div>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/10 text-secondary-300'>
                  <Truck className='w-4 h-4' />
                </div>
                <span>Live Courier Status Tracking</span>
              </div>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/10 text-secondary-300'>
                  <Gift className='w-4 h-4' />
                </div>
                <span>Free Custom Satin Ribbon Wrapping</span>
              </div>
            </div>
          </div>

          <div className='relative z-10 pt-8 text-[11px] text-primary-200/60 font-medium'>
            © {new Date().getFullYear()} Ekarthya Handmade & DIY Crafts
          </div>
        </div>

        {/* Right Panel */}
        <div className='md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-white'>
          <div className='space-y-1.5'>
            <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
              Sign In to Your Account
            </h1>
            <p className='text-xs text-gray-500 font-medium'>
              Enter your email address and password below to continue.
            </p>
          </div>

          <SignInForm />

          <div className='space-y-4 pt-2 border-t border-gray-100'>
            <div className='relative text-center'>
              <span className='bg-white px-3 text-xs text-gray-400 font-medium relative -top-3'>
                Or continue with
              </span>
            </div>

            <div className='grid grid-cols-2 gap-3 -mt-2'>
              <button
                type='button'
                onClick={() => toast.info('Google Sign-In integration ready')}
                className='py-3 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-all font-semibold text-xs text-gray-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm'
              >
                <FcGoogle className='w-4 h-4' />
                <span>Google</span>
              </button>

              <button
                type='button'
                onClick={() => toast.info('Facebook Sign-In integration ready')}
                className='py-3 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-all font-semibold text-xs text-gray-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm'
              >
                <FaFacebook className='w-4 h-4 text-[#1877F2]' />
                <span>Facebook</span>
              </button>
            </div>
          </div>

          <p className='text-center text-xs text-gray-500 font-medium pt-1'>
            Don&apos;t have an account yet?{' '}
            <Link
              href='/sign-up'
              className='font-bold text-primary-600 hover:text-secondary-500 transition-colors underline'
            >
              Create Account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
