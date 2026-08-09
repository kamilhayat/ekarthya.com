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
import { useSession, signOut } from 'next-auth/react';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const cart = useCartStore((state) => state.cart);
  const totalItems = cart ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);

  const role = (session?.user as any)?.role;
  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : 'U';

  const navItems = [
    { name: 'Home', href: '/', icon: Home, isDrawerTrigger: false },
    { name: 'Collection', href: '/products', icon: Layers, isDrawerTrigger: false },
    { name: 'Cart', href: '/cart', icon: ShoppingBag, badge: totalItems, isDrawerTrigger: false },
    { name: 'Account', href: '#', icon: User, isDrawerTrigger: true },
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
                    className={`flex flex-col items-center justify-center px-6 py-2 rounded-4xl active:opacity-60 transition-all duration-150 cursor-pointer ${isActive ? 'bg-[#FFF0F2]' : 'bg-transparent'
                      }`}
                  >
                    <div className='relative'>
                      <Icon
                        className='w-5 h-5 transition-all duration-150'
                        style={{ color: isActive ? '#D9777F' : '#AAAAAA' }}
                        fill={isActive ? '#D9777F' : 'none'}
                        strokeWidth={isActive ? 0 : 1.8}
                      />
                    </div>
                    <span
                      className='text-[9px] font-semibold transition-colors duration-150'
                      style={{ color: isActive ? '#D9777F' : '#AAAAAA' }}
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
                  className={`flex flex-col items-center justify-center px-6 py-2 rounded-4xl active:opacity-60 transition-all duration-150 ${isActive ? 'bg-[#FFF0F2]' : 'bg-transparent'
                    }`}
                >
                  <div className='relative'>
                    <Icon
                      className='w-5 h-5 transition-all duration-150'
                      style={{ color: isActive ? '#D9777F' : '#AAAAAA' }}
                      fill={isActive ? '#D9777F' : 'none'}
                      strokeWidth={isActive ? 0 : 1.8}
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className='absolute -top-1.5 -right-2.5 min-w-4 h-4 px-0.5 rounded-full bg-[#D9777F] text-white text-[9px] font-bold flex items-center justify-center leading-none ring-2 ring-white'>
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className='text-[9px] font-semibold transition-colors duration-150'
                    style={{ color: isActive ? '#D9777F' : '#AAAAAA' }}
                  >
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
          {/* Backdrop Blur overlay */}
          <div
            onClick={() => setAccountDrawerOpen(false)}
            className='fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity'
          />

          {/* Drawer Sheet */}
          <div className='relative bg-white rounded-t-3xl shadow-2xl p-6 space-y-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300 z-10'>
            {/* Top Drag Indicator & Close */}
            <div className='flex items-center justify-between pb-2 border-b border-gray-100'>
              <div className='flex items-center gap-2'>
                <div className='w-8 h-1 bg-gray-300 rounded-full mx-auto' />
                <span className='text-xs font-bold uppercase tracking-widest text-[#0F382C] flex items-center gap-1'>
                  <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' /> Account Menu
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
            {session ? (
              <div className='bg-linear-to-r from-[#0F382C] to-[#1E5041] p-4 rounded-2xl text-white flex items-center gap-3 shadow-md'>
                <div className='w-12 h-12 rounded-full bg-[#D4AF37] text-[#0F382C] font-extrabold text-lg flex items-center justify-center shadow-inner shrink-0'>
                  {userInitial}
                </div>
                <div className='overflow-hidden flex-1'>
                  <h4 className='font-serif font-bold text-base text-white truncate'>
                    {session.user?.name || 'Valued Guest'}
                  </h4>
                  <p className='text-xs text-emerald-200 truncate font-light'>
                    {session.user?.email}
                  </p>
                  {role === 'admin' && (
                    <span className='inline-block mt-1 px-2 py-0.5 rounded-md bg-[#D4AF37] text-[#0F382C] text-[10px] font-extrabold uppercase tracking-wider'>
                      Admin Privilege
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className='bg-pink-50/70 border border-pink-100 p-4 rounded-2xl text-center space-y-3'>
                <p className='text-xs text-gray-600 font-medium'>
                  Sign in to track orders, save addresses & access personal offer perks!
                </p>
                <Link
                  href='/sign-in'
                  onClick={() => setAccountDrawerOpen(false)}
                  className='block w-full py-2.5 rounded-xl bg-[#0F382C] text-white text-xs font-bold hover:bg-[#1E5041] transition-all shadow-sm'
                >
                  Sign In / Create Account
                </Link>
              </div>
            )}

            {/* Navigation Links Group */}
            <div className='space-y-1.5'>
              {session && (
                <>
                  <Link
                    href='/account/my-orders'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-pink-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-pink-100/70 text-[#D9777F] flex items-center justify-center'>
                        <Package className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>My Orders</span>
                        <span className='text-[10px] text-gray-500'>Track current & past orders</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-[#D9777F] transition-colors' />
                  </Link>

                  <Link
                    href='/account/addresses'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-pink-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-emerald-100/70 text-[#0F382C] flex items-center justify-center'>
                        <MapPin className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>Saved Addresses</span>
                        <span className='text-[10px] text-gray-500'>Manage delivery locations</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-[#0F382C] transition-colors' />
                  </Link>

                  <Link
                    href='/account/profile'
                    onClick={() => setAccountDrawerOpen(false)}
                    className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-pink-50/60 transition-all text-gray-800 group'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-9 h-9 rounded-xl bg-amber-100/70 text-[#D4AF37] flex items-center justify-center'>
                        <Settings className='w-5 h-5' />
                      </div>
                      <div>
                        <span className='text-xs font-bold block text-gray-900'>Profile Settings</span>
                        <span className='text-[10px] text-gray-500'>Update personal details</span>
                      </div>
                    </div>
                    <ChevronRight className='w-4 h-4 text-gray-400 group-hover:text-[#D4AF37] transition-colors' />
                  </Link>

                  {role === 'admin' && (
                    <Link
                      href='/admin'
                      onClick={() => setAccountDrawerOpen(false)}
                      className='flex items-center justify-between p-3.5 rounded-2xl bg-amber-50 border border-amber-200/60 transition-all text-gray-800 group'
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-9 h-9 rounded-xl bg-[#0F382C] text-[#D4AF37] flex items-center justify-center'>
                          <Shield className='w-5 h-5' />
                        </div>
                        <div>
                          <span className='text-xs font-extrabold block text-[#0F382C]'>Admin Dashboard</span>
                          <span className='text-[10px] text-amber-700'>Products, orders & analytics</span>
                        </div>
                      </div>
                      <ChevronRight className='w-4 h-4 text-[#D4AF37]' />
                    </Link>
                  )}
                </>
              )}

              {/* General Store Links */}
              <Link
                href='/products'
                onClick={() => setAccountDrawerOpen(false)}
                className='flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 hover:bg-pink-50/60 transition-all text-gray-800 group'
              >
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-xl bg-purple-100/70 text-purple-600 flex items-center justify-center'>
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
            {session && (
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
