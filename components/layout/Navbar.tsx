'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flower2, Home, Info, Sparkles } from 'lucide-react';
import { NAV_LINKS } from '@/constants';
import SearchBar from '@/components/misc/SearchBar';
import UserMenu from '@/components/layout/UserMenu';

export default function Navbar() {
  const pathname = usePathname();

  const getIcon = (iconName?: string) => {
    if (iconName === 'Home') return Home;
    if (iconName === 'Info') return Info;
    return Flower2;
  };

  return (
    <header className='sticky top-0 z-40 glass-nav transition-all duration-300'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between h-20 gap-4'>
          {/* Brand Logo */}
          <Link href='/' className='flex items-center gap-3 group shrink-0'>
            <div className='bg-linear-to-tr from-pink-500/20 via-pink-300/10 to-amber-200/20 rounded-2xl p-0.5 shadow-xs transition-all duration-300 group-hover:shadow-md group-hover:scale-105'>
              <Flower2 className='w-6 h-6 animate-pulse-subtle' />
            </div>
            <div>
              <span className='font-serif text-2xl font-bold tracking-tight text-[#0F382C] block leading-none'>
                Blossom <span className='text-[#D9777F] font-normal'>&</span>{' '}
                DIY
              </span>
              <span className='text-[10px] tracking-widest uppercase text-[#8A9A86] font-medium flex items-center gap-1 mt-1'>
                Handmade & Floral{' '}
                <Sparkles className='w-3 h-3 text-[#D4AF37]' />
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className='hidden md:flex items-center gap-1 bg-white/50 backdrop-blur-md p-1.5 rounded-full border border-white/60 shadow-sm'>
            {NAV_LINKS.map((link) => {
              const Icon = getIcon(link.iconName);
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-[#0F382C] text-[#FAF7F2] shadow-md'
                      : 'text-gray-700 hover:text-[#0F382C] hover:bg-white/80'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[#D9777F]' : 'text-gray-500'
                    }`}
                  />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Search & User Menu */}
          <div className='flex items-center gap-2 sm:gap-3'>
            {/* Search Trigger */}
            <SearchBar />

            {/* Standalone UserMenu Component (Hidden on Mobile) */}
            <div className='hidden md:block'>
              <UserMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
