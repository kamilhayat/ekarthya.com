'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flower2, Home, Info, PhoneCall, Layers, ShoppingBag, Heart } from 'lucide-react';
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
    if (iconName === 'Layers') return Layers;
    if (iconName === 'PhoneCall') return PhoneCall;
    return Flower2;
  };

  return (
    <header className='sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-primary-100 shadow-xs transition-all duration-300'>
      <AnnouncementBar />

      <div className='w-full mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between h-20 gap-3 sm:gap-4'>
          {/* Brand Logo */}
          <div className='flex items-center shrink-0'>
            <Link href='/' className='flex items-center gap-2.5 group shrink-0'>
              <img
                src='/logo.jpg'
                alt='Ekarthya'
                className='h-11 sm:h-12 w-auto object-contain rounded-full shadow-xs transition-transform duration-300 group-hover:scale-105'
              />
              <div className='flex flex-col'>
                <span className='font-serif text-xl sm:text-2xl font-bold tracking-tight text-primary-300 leading-none'>
                  Ekarthya
                </span>
                <span className='text-[9px] tracking-widest uppercase text-gray-500 font-semibold mt-1 hidden sm:block'>
                  Handmade & DIY Crafts
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links + Search Bar Center Block */}
          <div className='hidden lg:flex items-center gap-4 mx-auto'>
            <nav className='flex items-center gap-1.5'>
              {NAV_LINKS.map((link) => {
                const Icon = getIcon(link.iconName);
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${isActive
                      ? 'bg-primary-50 text-primary-300 font-bold shadow-2xs'
                      : 'text-gray-600 hover:text-primary-300 hover:bg-gray-50'
                      }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-primary-500' : 'text-gray-400'}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className='h-5 w-px bg-gray-200/80 mx-1' />

            <div className='w-48 xl:w-56'>
              <SearchBar />
            </div>
          </div>
          <div className='flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto lg:ml-0'>
            <div className='block lg:hidden'>
              <SearchBar />
            </div>
            <Link
              href='/account/wishlist'
              className='relative p-2.5 rounded-2xl bg-primary-50 hover:bg-primary-100 text-primary-500 border border-primary-100 transition-all cursor-pointer shadow-2xs flex items-center justify-center'
              title='Wishlist'
            >
              <Heart className='w-4.5 h-4.5 fill-primary-500/10' />
              {wishlistItems.length > 0 && (
                <span className='absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-primary-500 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white shadow-xs'>
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link
              href='/cart'
              className='relative p-2.5 rounded-2xl bg-primary-50 hover:bg-primary-100 text-primary-600 border border-primary-100 transition-all cursor-pointer shadow-2xs flex items-center justify-center'
              title='Shopping Bag'
            >
              <ShoppingBag className='w-4.5 h-4.5' />
              {totalCartCount > 0 && (
                <span className='absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-primary-600 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white shadow-xs'>
                  {totalCartCount}
                </span>
              )}
            </Link>

            <div className='h-5 w-px bg-gray-200 mx-0.5 hidden sm:block' />
            <div className='hidden md:block'>
              <UserMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
