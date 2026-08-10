'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flower2, Home, Info, ShoppingBag, Heart } from 'lucide-react';
import { NAV_LINKS } from '@/constants';
import SearchBar from '@/components/misc/SearchBar';
import UserMenu from '@/components/layout/UserMenu';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import { useCartStore } from '@/store/cartStore';
import { useWishlist } from '@/hooks/useWishlist';
import { useStoreSettings } from '@/hooks/useSettings';

export default function Navbar() {
  const pathname = usePathname();
  const cart = useCartStore((state) => state.cart);
  const { data: wishlistItems = [] } = useWishlist();
  const { data: storeSettings } = useStoreSettings();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getIcon = (iconName?: string) => {
    if (iconName === 'Home') return Home;
    if (iconName === 'Info') return Info;
    return Flower2;
  };

  return (
    <header className='sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-pink-100/70 shadow-xs transition-all duration-300'>
      {/* Standalone Announcement Bar Component */}
      <AnnouncementBar />

      {/* Main Navbar Container */}
      <div className='w-full mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between h-20 gap-3 sm:gap-4'>
          {/* 1. Left: Brand Logo (Exact Left) */}
          <div className='flex items-center shrink-0'>
            <Link href='/' className='flex items-center gap-2.5 group'>
              <div className='w-10 h-10 rounded-2xl bg-linear-to-tr from-[#0F382C] via-[#1E5041] to-[#D9777F] flex items-center justify-center text-white shadow-md transition-transform duration-300 group-hover:scale-105'>
                <Flower2 className='w-5 h-5 text-white' />
              </div>
              <div className='flex flex-col'>
                <span className='font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0F382C] leading-none'>
                  {storeSettings?.storeName ? (
                    storeSettings.storeName
                  ) : (
                    <>Blossom <span className='text-[#D9777F] font-normal'>&</span> DIY</>
                  )}
                </span>
                <span className='text-[9px] tracking-widest uppercase text-gray-500 font-semibold mt-1 hidden sm:block'>
                  Botanical Studio
                </span>
              </div>
            </Link>
          </div>

          {/* 2. Center Group: Navigation Items + Embedded Search Bar Together */}
          <div className='hidden lg:flex items-center gap-4 mx-auto'>
            <nav className='flex items-center gap-1.5'>
              {NAV_LINKS.map((link) => {
                const Icon = getIcon(link.iconName);
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-[#FFF0F2] text-[#D9777F] font-bold shadow-2xs'
                        : 'text-gray-600 hover:text-[#0F382C] hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#D9777F]' : 'text-gray-400'}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className='h-5 w-px bg-gray-200/80 mx-1' />

            {/* Search Bar grouped right next to Nav Items */}
            <div className='w-48 xl:w-56'>
              <SearchBar />
            </div>
          </div>

          {/* 3. Right Controls: Styled Background Badges for Search, Wishlist, Cart & Profile */}
          <div className='flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto lg:ml-0'>
            {/* Search Bar (Icon-Only with soft pink BG on Mobile) */}
            <div className='block lg:hidden'>
              <SearchBar />
            </div>

            {/* Wishlist Icon Badge with Default Background Pill */}
            <Link
              href='/account/wishlist'
              className='relative p-2.5 rounded-2xl bg-pink-50/80 hover:bg-pink-100 text-[#D9777F] border border-pink-100 transition-all cursor-pointer shadow-2xs flex items-center justify-center'
              title='Wishlist'
            >
              <Heart className='w-4.5 h-4.5 fill-[#D9777F]/10' />
              {wishlistItems.length > 0 && (
                <span className='absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#D9777F] text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white shadow-xs'>
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart Icon Badge with Default Background Pill */}
            <Link
              href='/cart'
              className='relative p-2.5 rounded-2xl bg-[#0F382C]/5 hover:bg-[#0F382C]/10 text-[#0F382C] border border-[#0F382C]/10 transition-all cursor-pointer shadow-2xs flex items-center justify-center'
              title='Shopping Bag'
            >
              <ShoppingBag className='w-4.5 h-4.5' />
              {totalCartCount > 0 && (
                <span className='absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#0F382C] text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white shadow-xs'>
                  {totalCartCount}
                </span>
              )}
            </Link>

            <div className='h-5 w-px bg-gray-200 mx-0.5 hidden sm:block' />

            {/* Login / User Menu Profile */}
            <div className='hidden md:block'>
              <UserMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
