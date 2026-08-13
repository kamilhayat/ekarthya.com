import Link from 'next/link';
import { ShieldAlert, ArrowRight, Home } from 'lucide-react';

interface UnauthorizedContentProps {
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export default function UnauthorizedContent({
  title = 'Unauthorized',
  description = "You don't have permission to access this page.",
  primaryHref = '/',
  primaryLabel = 'Back to Store',
  secondaryHref,
  secondaryLabel,
}: UnauthorizedContentProps) {
  return (
    <div className='flex items-center justify-center px-4 py-16'>
      <div className='relative z-10 w-full max-w-lg'>
        <div className='relative bg-white/90 backdrop-blur-sm rounded-4xl border border-primary-100 shadow-xl shadow-primary-100/20 overflow-hidden'>
          <div className='h-1.5 bg-linear-to-r from-red-400 via-orange-400 to-red-500' />

          <div className='px-6 sm:px-10 py-8 text-center space-y-6'>
            <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-extrabold uppercase tracking-widest border border-red-100'>
              <ShieldAlert className='w-3.5 h-3.5' />
              Access Denied
            </div>

            <div className='flex justify-center'>
              <div className='w-20 h-20 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center'>
                <ShieldAlert className='w-10 h-10 text-red-400' />
              </div>
            </div>

            <div className='space-y-2.5'>
              <h1 className='font-serif text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight'>
                {title}
              </h1>
              <p className='text-sm text-gray-500 leading-relaxed max-w-sm mx-auto'>
                {description}
              </p>
            </div>

            <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1'>
              <Link
                href={primaryHref}
                className='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition-colors shadow-sm'
              >
                <Home className='w-4 h-4' />
                {primaryLabel}
                <ArrowRight className='w-4 h-4' />
              </Link>

              {secondaryHref && secondaryLabel && (
                <Link
                  href={secondaryHref}
                  className='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors'
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
