'use client';

import { useSession } from 'next-auth/react';
import { User, Mail, Shield, Calendar, MapPin, Package, Heart } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { data: session } = useSession();

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : 'U';

  const role = (session?.user as any)?.role || 'Customer';

  return (
    <div className='max-w-4xl mx-auto space-y-6 pb-6'>
      {/* Profile Header Banner */}
      <div className='bg-linear-to-r from-[#0F382C] via-[#1E5041] to-[#0F382C] rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden'>
        <div className='absolute -right-8 -bottom-8 w-40 h-40 bg-secondary-300/10 rounded-full blur-2xl pointer-events-none' />

        <div className='flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10 text-center sm:text-left'>
          <div className='w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-secondary-300 text-primary-700 font-serif font-extrabold text-3xl sm:text-4xl flex items-center justify-center shadow-md shrink-0 border-4 border-white/20'>
            {userInitial}
          </div>

          <div className='space-y-2 flex-1'>
            <div className='flex flex-wrap items-center justify-center sm:justify-start gap-2'>
              <h1 className='font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white'>
                {session?.user?.name || 'Valued Member'}
              </h1>
              <span className='px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-secondary-300 text-xs font-bold uppercase tracking-wider'>
                {role} Account
              </span>
            </div>
            <p className='text-emerald-100 text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-2 font-light'>
              <Mail className='w-4 h-4 text-secondary-300' />
              {session?.user?.email || 'user@example.com'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Action Grid */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <Link
          href='/account/my-orders'
          className='bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 group'
        >
          <div className='w-12 h-12 rounded-xl bg-primary-50 text-secondary-400 flex items-center justify-center group-hover:scale-110 transition-transform'>
            <Package className='w-6 h-6' />
          </div>
          <div>
            <h3 className='font-bold text-gray-900 text-sm'>My Orders</h3>
            <p className='text-xs text-gray-500'>Track & view orders</p>
          </div>
        </Link>

        <Link
          href='/account/addresses'
          className='bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 group'
        >
          <div className='w-12 h-12 rounded-xl bg-emerald-50 text-primary-700 flex items-center justify-center group-hover:scale-110 transition-transform'>
            <MapPin className='w-6 h-6' />
          </div>
          <div>
            <h3 className='font-bold text-gray-900 text-sm'>Saved Addresses</h3>
            <p className='text-xs text-gray-500'>Manage locations</p>
          </div>
        </Link>

        <Link
          href='/account/wishlist'
          className='bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4 group'
        >
          <div className='w-12 h-12 rounded-xl bg-amber-50 text-secondary-300 flex items-center justify-center group-hover:scale-110 transition-transform'>
            <Heart className='w-6 h-6' />
          </div>
          <div>
            <h3 className='font-bold text-gray-900 text-sm'>Wishlist</h3>
            <p className='text-xs text-gray-500'>Favorite items</p>
          </div>
        </Link>
      </div>

      {/* Account Details Card */}
      <div className='bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6'>
        <h2 className='font-serif text-lg font-bold text-primary-700 border-b border-gray-100 pb-3'>
          Personal Information
        </h2>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm'>
          <div className='space-y-1'>
            <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider block'>Full Name</span>
            <p className='font-bold text-gray-800'>{session?.user?.name || 'Not provided'}</p>
          </div>

          <div className='space-y-1'>
            <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider block'>Email Address</span>
            <p className='font-bold text-gray-800'>{session?.user?.email || 'Not provided'}</p>
          </div>

          <div className='space-y-1'>
            <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider block'>Role Access</span>
            <p className='font-bold text-emerald-800 capitalize'>{role}</p>
          </div>

          <div className='space-y-1'>
            <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider block'>Account Status</span>
            <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold'>
              <span className='w-2 h-2 rounded-full bg-emerald-500 animate-pulse' /> Active Member
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}