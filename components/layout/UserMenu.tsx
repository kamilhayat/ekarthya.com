'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import {
  User,
  LogOut,
  MapPin,
  Package,
  Shield,
  ChevronDown,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import UserAvatar from '@/components/misc/UserAvatar';

export default function UserMenu() {
  const { user, isAuthenticated, isAdmin } = useCurrentUser();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <Link
        href='/sign-in'
        className='relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-linear-to-r from-secondary-500 via-secondary-400 to-secondary-500 text-white font-bold text-xs tracking-wide shadow-md hover:shadow-lg hover:shadow-secondary-500/25 transition-all duration-300 group cursor-pointer overflow-hidden border border-secondary-300/40 hover:scale-[1.03] active:scale-[0.98]'
      >
        <span className='absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
        <User className='w-3.5 h-3.5 text-white transition-transform group-hover:scale-110' />
        <span className='relative z-10'>Sign In</span>
      </Link>
    );
  }

  return (
    <div className='relative' ref={dropdownRef}>
      <button
        type='button'
        onClick={() => setDropdownOpen((prev) => !prev)}
        className='flex items-center gap-2.5 p-1 pr-3.5 rounded-full bg-white/95 border border-primary-100 hover:border-secondary-300 text-gray-900 hover:bg-primary-50/80 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md ring-2 ring-primary-500/10 hover:ring-secondary-300/30'
      >
        <UserAvatar
          name={user.name}
          image={user.image}
          size='sm'
          className='shadow-xs ring-2 ring-secondary-300/60 object-cover'
        />
        <span className='text-xs font-extrabold text-primary-700 hidden lg:inline-block max-w-25 truncate tracking-tight'>
          {user.name || 'Account'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-secondary-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {dropdownOpen && (
        <div className='absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl border border-primary-100 shadow-2xl z-50 p-2 space-y-1'>
          <div className='p-3 rounded-xl bg-primary-50 border border-primary-100 space-y-0.5'>
            <p className='text-xs font-bold text-primary-400 truncate'>
              {user.name}
            </p>
            <p className='text-[11px] text-gray-500 truncate font-medium'>
              {user.email}
            </p>
          </div>

          <Link
            href='/account/my-orders'
            onClick={() => setDropdownOpen(false)}
            className='flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-primary-400 transition-colors'
          >
            <Package className='w-4 h-4 text-primary-400' />
            <span>My Orders</span>
          </Link>

          <Link
            href='/account/addresses'
            onClick={() => setDropdownOpen(false)}
            className='flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-primary-400 transition-colors'
          >
            <MapPin className='w-4 h-4 text-primary-400' />
            <span>Saved Addresses</span>
          </Link>

          {isAdmin && (
            <Link
              href='/admin'
              onClick={() => setDropdownOpen(false)}
              className='flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-secondary-500 hover:bg-secondary-50 transition-colors'
            >
              <Shield className='w-4 h-4 text-secondary-500' />
              <span>Admin Dashboard</span>
            </Link>
          )}

          <button
            type='button'
            onClick={() => {
              setDropdownOpen(false);
              signOut({ callbackUrl: '/' });
            }}
            className='w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer pt-2 border-t border-gray-100'
          >
            <LogOut className='w-4 h-4' />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
