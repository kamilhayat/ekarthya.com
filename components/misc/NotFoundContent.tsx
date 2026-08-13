import Link from 'next/link';
import { Sparkles, Home, ShoppingBag, ArrowRight, Leaf } from 'lucide-react';

export default function NotFoundContent() {
  return (
    <div className='relative flex items-center justify-center px-4 mt-10 pb-12'>
      <div className='absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-200/25 blur-3xl pointer-events-none' />
      <div className='absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-secondary-200/20 blur-3xl pointer-events-none' />
      <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] rounded-full bg-primary-50/40 blur-3xl pointer-events-none' />

      <div className='relative z-10 w-full max-w-lg'>
        <div className='relative bg-white/90 backdrop-blur-sm rounded-4xl border border-primary-100 shadow-xl shadow-primary-100/20 overflow-hidden'>
          <div className='h-1.5 bg-linear-to-r from-primary-400 via-secondary-400 to-primary-500' />

          <div className='px-6 sm:px-10 py-6 text-center space-y-6'>
            <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-50 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100'>
              <Sparkles className='w-3.5 h-3.5 text-secondary-500' />
              Lost in the Garden
            </div>

            <div className='flex justify-center'>
              <span className='font-serif text-7xl sm:text-8xl md:text-9xl font-bold text-primary-200/90 leading-none select-none'>
                404
              </span>
            </div>

            <div className='space-y-2.5 '>
              <h1 className='font-serif text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight'>
                This page has{' '}
                <span className='text-primary-600 italic'>wilted away</span>
              </h1>
              <p className='text-sm text-gray-500 leading-relaxed max-w-sm mx-auto'>
                The link may be broken, or the page was removed. Let&apos;s
                bring you back to something beautiful at Ekarthya.
              </p>
            </div>

            <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1'>
              <Link
                href='/'
                className='inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-primary-600 text-white text-sm font-bold hover:bg-primary-700 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-primary-200/50'
              >
                <Home className='w-4 h-4' />
                Back to Home
              </Link>
              <Link
                href='/products'
                className='inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border-2 border-gray-200 bg-white text-gray-700 text-sm font-bold hover:border-primary-200 hover:text-primary-700 hover:bg-primary-50/50 transition-all'
              >
                <ShoppingBag className='w-4 h-4' />
                Shop Products
              </Link>
            </div>

            <div className='pt-4 border-t border-gray-100'>
              <p className='text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-3'>
                You might also like
              </p>
              <div className='flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold'>
                <Link
                  href='/categories'
                  className='inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors'
                >
                  Categories
                  <ArrowRight className='w-3 h-3' />
                </Link>
                <Link
                  href='/contact-us'
                  className='inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors'
                >
                  Contact Us
                  <ArrowRight className='w-3 h-3' />
                </Link>
                <Link
                  href='/about-us'
                  className='inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors'
                >
                  About Ekarthya
                  <ArrowRight className='w-3 h-3' />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className='absolute bottom-2 -right-2 translate-y-1/2 z-20 pointer-events-none'
        >
          <Leaf
            className='w-16 h-16 sm:w-24 sm:h-24 text-primary-400  opacity-50'
            strokeWidth={1.25}
          />
        </div>
      </div>
    </div>
  );
}
