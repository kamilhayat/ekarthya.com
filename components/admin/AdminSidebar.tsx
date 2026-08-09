'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Flower2, Sparkles, ArrowLeft } from 'lucide-react';
import { SIDEBAR_LINKS } from '@/constants/admin';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userRole = ((session?.user as any)?.role || 'customer') as string;

  const visibleLinks = SIDEBAR_LINKS.filter(
    (link) => link.role === 'all' || link.role === userRole,
  );

  return (
    <aside className='w-64 bg-white border-r border-pink-100 flex flex-col justify-between min-h-screen p-4 sm:p-5 sticky top-0 shrink-0 shadow-sm'>
      <div className='space-y-8'>
        {/* Brand Header & Role Badge */}
        <div className='space-y-3 pb-4 border-b border-pink-100'>
          <Link href='/' className='flex items-center gap-2.5 group'>
            <div className='w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0F382C] to-[#D9777F] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform'>
              <Flower2 className='w-5 h-5' />
            </div>
            <div>
              <span className='font-serif text-lg font-bold tracking-tight text-[#0F382C] block leading-none'>
                Blossom <span className='text-[#D9777F] font-normal'>{userRole === 'admin' ? 'Admin' : 'Account'}</span>
              </span>
              <span className='text-[10px] tracking-widest uppercase text-[#8A9A86] font-medium flex items-center gap-1 mt-1'>
                {userRole === 'admin' ? 'Management Panel' : 'Customer Portal'}{' '}
                <Sparkles className='w-2.5 h-2.5 text-[#D4AF37]' />
              </span>
            </div>
          </Link>
        </div>

        {/* Role-Filtered Sidebar Links */}
        <nav className='space-y-1.5'>
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.href === '/admin' || link.href === '/account/profile'
                ? pathname === link.href
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-[#0F382C] text-[#FAF7F2] shadow-md'
                    : 'text-gray-600 hover:bg-pink-50/70 hover:text-[#0F382C]'
                }`}
              >
                <div className='flex items-center gap-3'>
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[#D4AF37]' : 'text-gray-400'
                    }`}
                  />
                  <span>{link.name}</span>
                </div>
                {link.badge && (
                  <span className='px-2 py-0.5 rounded-full bg-[#D9777F] text-white text-[10px] font-extrabold'>
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Back to Storefront Footer Action */}
      <div className='pt-4 border-t border-gray-100'>
        <Link
          href='/'
          className='flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-gray-500 hover:bg-gray-100 hover:text-[#0F382C] transition-all'
        >
          <ArrowLeft className='w-4 h-4' />
          <span>Back to Storefront</span>
        </Link>
      </div>
    </aside>
  );
}
