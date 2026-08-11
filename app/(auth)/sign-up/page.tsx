'use client';

import Link from 'next/link';
import { Sparkles, Flower2, Truck, Gift } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook } from 'react-icons/fa';
import SignUpForm from './SignUpForm';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function SignUpPage() {
  return (
    <div className='min-h-[85vh] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden'>
      <div className='absolute -top-24 -left-24 w-96 h-96 rounded-full bg-secondary-200/30 blur-3xl pointer-events-none' />
      <div className='absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-primary-200/20 blur-3xl pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className='relative w-full max-w-4xl bg-white rounded-4xl shadow-2xl border border-primary-100 grid grid-cols-1 md:grid-cols-12 overflow-hidden z-10'
      >
        {/* Left Panel */}
        <div className='md:col-span-5 bg-linear-to-br from-secondary-500 via-secondary-400 to-primary-500 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden'>
          <div className='absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] bg-size-[20px_20px] pointer-events-none' />

          <div className='relative z-10 space-y-6'>
            <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 text-xs font-semibold text-white border border-white/20'>
              <Sparkles className='w-3.5 h-3.5 text-white' /> Join Ekarthya
            </div>

            <div className='space-y-3'>
              <h2 className='font-serif text-3xl sm:text-4xl font-bold leading-tight'>
                Craft Your Own Floral Moments.
              </h2>
              <p className='text-xs sm:text-sm text-white/80 leading-relaxed font-light'>
                Join our exclusive botanical family to unlock special member discounts, save custom delivery addresses, and manage your orders seamlessly.
              </p>
            </div>

            <div className='space-y-3 pt-4 border-t border-white/10 text-xs sm:text-sm font-medium text-white/90'>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/15'>
                  <Flower2 className='w-4 h-4' />
                </div>
                <span>Fresh Handpicked Botanical Blooms</span>
              </div>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/15'>
                  <Truck className='w-4 h-4' />
                </div>
                <span>Live Courier Status Tracking</span>
              </div>
              <div className='flex items-center gap-3'>
                <div className='p-1.5 rounded-lg bg-white/15'>
                  <Gift className='w-4 h-4' />
                </div>
                <span>Exclusive Member Coupons & Perks</span>
              </div>
            </div>
          </div>

          <div className='relative z-10 pt-8 text-[11px] text-white/50 font-medium'>
            © {new Date().getFullYear()} Ekarthya Handmade & DIY Crafts
          </div>
        </div>

        {/* Right Panel */}
        <div className='md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-white'>
          <div className='space-y-1.5'>
            <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
              Create Your Account
            </h1>
            <p className='text-xs text-gray-500 font-medium'>
              Enter your details below to get started with Ekarthya.
            </p>
          </div>

          <SignUpForm />

          <div className='space-y-4 pt-2 border-t border-gray-100'>
            <div className='relative text-center'>
              <span className='bg-white px-3 text-xs text-gray-400 font-medium relative -top-3'>
                Or sign up with
              </span>
            </div>

            <div className='grid grid-cols-2 gap-3 -mt-2'>
              <button
                type='button'
                onClick={() => toast.info('Google Sign-Up integration ready')}
                className='py-3 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-all font-semibold text-xs text-gray-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm'
              >
                <FcGoogle className='w-4 h-4' />
                <span>Google</span>
              </button>

              <button
                type='button'
                onClick={() => toast.info('Facebook Sign-Up integration ready')}
                className='py-3 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-primary-50 hover:border-primary-200 transition-all font-semibold text-xs text-gray-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm'
              >
                <FaFacebook className='w-4 h-4 text-[#1877F2]' />
                <span>Facebook</span>
              </button>
            </div>
          </div>

          <p className='text-center text-xs text-gray-500 font-medium pt-1'>
            Already have an account?{' '}
            <Link
              href='/sign-in'
              className='font-bold text-primary-600 hover:text-secondary-500 transition-colors underline'
            >
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
