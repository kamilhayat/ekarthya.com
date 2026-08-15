'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Layers,
  ShoppingBag,
  User,
  X,
  Package,
  MapPin,
  Heart,
  Shield,
  LogOut,
  ChevronRight,
  Sparkles,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { signOut } from 'next-auth/react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import UserAvatar from '@/components/misc/UserAvatar';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user, isAuthenticated, isAdmin } = useCurrentUser();
  const cart = useCartStore((state) => state.cart);
  const totalItems = cart ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);

  const navItems = [
    { name: 'Home', href: '/', icon: Home, isDrawerTrigger: false },
    { name: 'Collection', href: '/products', icon: Layers, isDrawerTrigger: false },
    { name: 'Cart', href: '/cart', icon: ShoppingBag, badge: totalItems, isDrawerTrigger: false },
    {
      name: isAuthenticated ? 'Profile' : 'Account',
      href: '#',
      icon: User,
      isDrawerTrigger: true,
      isProfile: isAuthenticated,
    },
  ];

  return (
    <>
      {/* Floating Bottom Nav */}
      <div className='md:hidden fixed bottom-4 inset-x-4 z-40'>
        <div className='bg-white rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.15)] border border-gray-100 px-3 py-1.5'>
          <div className='flex items-center justify-around gap-1'>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.isDrawerTrigger
                ? accountDrawerOpen || pathname.startsWith('/account') || pathname.startsWith('/admin')
                : item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href.split('#')[0]);

              if (item.isDrawerTrigger) {
                return (
                  <button
                    key={item.name}
                    type='button'
                    onClick={() => setAccountDrawerOpen(true)}
                    className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-3xl active:opacity-60 transition-all duration-150 cursor-pointer ${
                      isActive ? 'bg-primary-50' : 'bg-transparent'
                    }`}
                  >
                    <div className='relative flex items-center justify-center'>
                      {item.isProfile ? (
                        <div
                          className={`w-5.5 h-5.5 rounded-full overflow-hidden border-1.5 transition-all ${
                            isActive
                              ? 'border-primary-500 ring-2 ring-primary-200'
                              : 'border-gray-300'
                          }`}
                        >
                          <UserAvatar
                            name={user?.name}
                            image={user?.image}
                            size='sm'
                            className='w-full h-full text-[9px]'
                            fallbackClassName='bg-primary-500 text-white font-bold'
                          />
                        </div>
                      ) : (
                        <Icon
                          className={`w-5 h-5 transition-all duration-150 ${
                            isActive ? 'text-primary-500' : 'text-gray-400'
                          }`}
                          fill={isActive ? 'currentColor' : 'none'}
                          strokeWidth={isActive ? 0 : 1.8}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-bold mt-0.5 transition-colors duration-150 ${
                        isActive ? 'text-primary-600' : 'text-gray-400'
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex flex-col items-center justify-center px-6 py-2 rounded-4xl active:opacity-60 transition-all duration-150 ${
                    isActive ? 'bg-primary-50' : 'bg-transparent'
                  }`}
                >
                  <div className='relative'>
                    <Icon
                      className={`w-5 h-5 transition-all duration-150 ${isActive ? 'text-primary-500' : 'text-gray-400'}`}
                      fill={isActive ? 'currentColor' : 'none'}
                      strokeWidth={isActive ? 0 : 1.8}
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className='absolute -top-1.5 -right-2.5 min-w-4 h-4 px-0.5 rounded-full bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center leading-none ring-2 ring-white'>
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className={`text-[9px] font-semibold transition-colors duration-150 ${isActive ? 'text-primary-500' : 'text-gray-400'}`}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Account Slide-up Drawer */}
      {accountDrawerOpen && (
        <div className='md:hidden fixed inset-0 z-50 flex flex-col justify-end'>
          <div
            onClick={() => setAccountDrawerOpen(false)}
            className='fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity'
          />

          <div className='relative bg-white rounded-t-3xl shadow-2xl p-6 space-y-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300 z-10'>
            {/* Top Drag Indicator & Close */}
            <div className='flex items-center justify-between pb-2 border-b border-gray-100'>
              <div className='flex items-center gap-2'>
                <div className='w-8 h-1 bg-gray-300 rounded-full mx-auto' />
                <span className='text-xs font-bold uppercase tracking-widest text-primary-600 flex items-center gap-1'>
                  <Sparkles className='w-3.5 h-3.5 text-secondary-400' /> Account Menu
                </span>
              </div>
              <button
                type='button'
                onClick={() => setAccountDrawerOpen(false)}
                className='p-1.5 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors'
              >
                <X className='w-4 h-4' />
              </button>
            </div>

            {/* Profile Info Header */}
            {isAuthenticated && user ? (
              <div className='bg-linear-to-r from-primary-600 to-primary-500 p-4 rounded-2xl text-white flex items-center gap-3 shadow-md'>
                <UserAvatar
                  name={user.name}
                  image={user.image}
                  size='lg'
                  className='shadow-inner ring-2 ring-white/30'
                  fallbackClassName='bg-secondary-300 text-primary-700'
                />
                <div className='overflow-hidden flex-1'>
                  <h4 className='font-serif font-bold text-base text-white truncate'>
                    {user.name || 'Valued Guest'}
                  </h4>
                  <p className='text-xs text-primary-100 truncate font-light'>
                    {user.email}
                  </p>
                  {isAdmin && (
                    <span className='inline-block mt-1 px-2 py-0.5 rounded-md bg-secondary-300 text-primary-700 text-[10px] font-extrabold uppercase tracking-wider'>
                      Admin Privilege
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className='bg-primary-50/70 border border-primary-100 p-4 rounded-2xl text-center space-y-3'>
                <p className='text-xs text-gray-600 font-medium'>
                  Sign in to track orders, save addresses & access personal offer perks!
                </p>
                <Link
                  href='/sign-in'
                  onClick={() => setAccountDrawerOpen(false)}
                  className='block w-full py-2.5 rounded-xl bg-primary-500 text-white text-xs font-bold hover:bg-primary-600 transition-all shadow-sm'
                >
                  Sign In / Create Account
                </Link>
              </div>
            )}

            {/* Navigation Links Group */}
            <div className='space-y-1.5'>
              {isAuthenticated && (
                <>
                  <Link
                    href='/account/my-orders'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-primary-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-secondary-50 text-secondary-400 flex items-center justify-center'>
                        <Package className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>My Orders</span>
                        <span className='text-[10px] text-gray-500'>Track current & past orders</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-secondary-400 transition-colors' />
                  </Link>

                  <Link
                    href='/account/addresses'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-primary-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center'>
                        <MapPin className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>Saved Addresses</span>
                        <span className='text-[10px] text-gray-500'>Manage delivery locations</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-primary-500 transition-colors' />
                  </Link>

                  <Link
                    href='/account/profile'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-primary-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-secondary-50 text-secondary-400 flex items-center justify-center'>
                        <Settings className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>Profile Settings</span>
                        <span className='text-[10px] text-gray-500'>Update personal details</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-secondary-400 transition-colors' />
                  </Link>

                  {isAdmin && (
                    <Link
                      href='/admin'
                      onClick={() => setAccountDrawerOpen(false)}
                      className='flex items-center justify-between p-3.5 rounded-2xl bg-primary-50 border border-primary-100 transition-all text-gray-800 group'
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-9 h-9 rounded-xl bg-primary-600 text-secondary-300 flex items-center justify-center'>
                          <Shield className='w-5 h-5' />
                        </div>
                        <div>
                          <span className='text-xs font-extrabold block text-primary-700'>Admin Dashboard</span>
                          <span className='text-[10px] text-primary-400'>Products, orders & analytics</span>
                        </div>
                      </div>
                      <ChevronRight className='w-4 h-4 text-secondary-300' />
                    </Link>
                  )}
                </>
              )}

              <Link
                href='/products'
                onClick={() => setAccountDrawerOpen(false)}
                className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-primary-50/60 transition-all text-gray-800 group'
              >
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-xl bg-primary-50 text-primary-400 flex items-center justify-center'>
                    <Layers className='w-5 h-5' />
                  </div>
                  <div>
                    <span className='text-xs font-bold block text-gray-900'>Browse All Products</span>
                    <span className='text-[10px] text-gray-500'>Explore full floral catalog</span>
                  </div>
                </div>
                <ChevronRight className='w-4 h-4 text-gray-400' />
              </Link>
            </div>

            {/* Logout Button */}
            {isAuthenticated && (
              <button
                type='button'
                onClick={() => {
                  setAccountDrawerOpen(false);
                  signOut({ callbackUrl: '/' });
                }}
                className='w-full py-3 rounded-2xl bg-red-50 text-red-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors cursor-pointer border border-red-100'
              >
                <LogOut className='w-4 h-4' />
                Sign Out from Account
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
