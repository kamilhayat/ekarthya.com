'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import {
  Menu,
  Home,
  ChevronDown,
  LogOut,
  Package,
  MapPin,
  Shield,
} from 'lucide-react';
import RoleGuard from '@/components/auth/RoleGuard';
import { useSidebarStore } from '@/store/sidebarStore';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import UserAvatar from '@/components/misc/UserAvatar';

export default function DashboardNavbar() {
  const { user } = useCurrentUser();
  const toggleSidebar = useSidebarStore((state) => state.toggleSidebar);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const userName = user?.name || 'User';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className='h-16 bg-white border-b border-gray-100 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs'>
      <div className='flex items-center gap-3.5'>
        <button
          type='button'
          onClick={toggleSidebar}
          className='w-10 h-10 rounded-xl bg-gray-100/80 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors flex items-center justify-center cursor-pointer shrink-0'
          title='Toggle Sidebar'
        >
          <Menu className='w-5 h-5' />
        </button>

        <div className='flex items-center gap-2.5 min-w-0'>
          <div className='flex flex-col'>
            <div className='flex items-center gap-2'>
              <span className='text-[10px] uppercase font-bold text-gray-400 tracking-wider hidden sm:inline-block'>
                Welcome back,
              </span>
              <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100'>
                <span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
                Online
              </span>
            </div>
            <h1 className='font-serif text-base sm:text-lg font-bold text-primary-700 truncate leading-tight'>
              {userName}
            </h1>
          </div>
        </div>
      </div>

      <div className='flex items-center gap-3 sm:gap-4'>
        <Link
          href='/'
          className='hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-primary-600 hover:bg-primary-50 hover:border-primary-200 transition-all shadow-xs cursor-pointer'
        >
          <Home className='w-3.5 h-3.5 text-secondary-400' />
          <span>View Website</span>
        </Link>

        <div className='relative' ref={dropdownRef}>
          <button
            type='button'
            onClick={() => setDropdownOpen((prev) => !prev)}
            className='flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-white/95 border border-primary-100 hover:border-secondary-300 text-gray-900 hover:bg-primary-50/80 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md ring-2 ring-primary-500/10 hover:ring-secondary-300/30'
          >
            <UserAvatar
              name={userName}
              image={user?.image}
              size='md'
              className='shadow-xs ring-2 ring-secondary-300/60 object-cover'
            />

            <div className='hidden md:block text-left min-w-0 pr-1'>
              <p className='text-xs font-extrabold text-primary-700 truncate leading-tight tracking-tight'>
                {userName}
              </p>
              <RoleGuard
                allowedRoles={['admin']}
                fallback={
                  <p className='text-[10px] text-gray-400 font-bold uppercase tracking-wider truncate mt-0.5'>
                    Customer
                  </p>
                }
              >
                <p className='text-[10px] text-secondary-400 font-bold uppercase tracking-wider truncate mt-0.5'>
                  Super Admin
                </p>
              </RoleGuard>
            </div>

            <ChevronDown className={`w-3.5 h-3.5 text-secondary-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className='absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-primary-100 shadow-2xl z-50 p-2 space-y-1'>
              <div className='p-3 rounded-xl bg-primary-50/60 border border-primary-100 space-y-0.5'>
                <p className='text-xs font-bold text-primary-700 truncate'>
                  {userName}
                </p>
                <p className='text-[11px] text-gray-500 truncate font-medium'>
                  {user?.email}
                </p>
              </div>

              <Link
                href='/account/my-orders'
                onClick={() => setDropdownOpen(false)}
                className='flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors'
              >
                <Package className='w-4 h-4 text-secondary-400' />
                <span>My Orders</span>
              </Link>

              <RoleGuard allowedRoles={['admin']}>
                <Link
                  href='/admin'
                  onClick={() => setDropdownOpen(false)}
                  className='flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-primary-600 hover:bg-primary-50 transition-colors'
                >
                  <Shield className='w-4 h-4 text-primary-500' />
                  <span>Admin Dashboard</span>
                </Link>
              </RoleGuard>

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
      </div>
    </header>
  );
}
