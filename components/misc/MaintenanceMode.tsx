import Link from 'next/link';
import { Wrench, Mail, Home } from 'lucide-react';

interface MaintenanceModeProps {
  storeName?: string;
  supportEmail?: string;
}

export default function MaintenanceMode({
  storeName = 'Ekarthya',
  supportEmail = 'support@ekarthya.com',
}: MaintenanceModeProps) {
  return (
    <div className='min-h-screen flex items-center justify-center px-4 bg-stone-50'>
      <div className='w-full max-w-lg bg-white rounded-4xl border border-primary-100 shadow-xl overflow-hidden'>
        <div className='h-1.5 bg-linear-to-r from-primary-400 via-secondary-400 to-primary-500' />
        <div className='px-6 sm:px-10 py-10 text-center space-y-6'>
          <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[10px] font-extrabold uppercase tracking-widest border border-amber-100'>
            <Wrench className='w-3.5 h-3.5' />
            Under Maintenance
          </div>

          <div className='flex justify-center'>
            <div className='w-20 h-20 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center'>
              <Wrench className='w-10 h-10 text-primary-400' />
            </div>
          </div>

          <div className='space-y-2.5'>
            <h1 className='font-serif text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight'>
              {storeName} is blooming behind the scenes
            </h1>
            <p className='text-sm text-gray-500 leading-relaxed max-w-sm mx-auto'>
              We&apos;re making a few improvements to serve you better. The store
              will be back online shortly.
            </p>
          </div>

          <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1'>
            <a
              href={`mailto:${supportEmail}`}
              className='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors'
            >
              <Mail className='w-4 h-4' />
              Contact Support
            </a>
            <Link
              href='/sign-in'
              className='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition-colors shadow-sm'
            >
              <Home className='w-4 h-4' />
              Admin Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
