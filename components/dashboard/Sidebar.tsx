'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Flower2, LogOut } from 'lucide-react';
import {
  ADMIN_SIDEBAR_GROUPS,
  CUSTOMER_SIDEBAR_GROUPS,
} from '@/constants/admin';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userRole = ((session?.user as any)?.role || 'customer') as string;
  const isAdmin = userRole === 'admin';

  const sidebarGroups = isAdmin
    ? ADMIN_SIDEBAR_GROUPS
    : CUSTOMER_SIDEBAR_GROUPS;

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : 'U';

  return (
    <aside className='w-60 bg-white border-r border-gray-200 flex flex-col justify-between h-screen sticky top-0 shrink-0 p-4 pb-0 space-y-4 shadow-sm z-30 overflow-hidden'>
      <div className='flex items-center gap-3 pb-3 border-b border-gray-100 shrink-0'>
        <div className='w-9.5 h-9.5 rounded-xl bg-[#0F382C] flex items-center justify-center text-[#D4AF37] shadow-sm shrink-0'>
          <Flower2 className='w-5 h-5' />
        </div>
        <div className='min-w-0'>
          <h2 className='font-serif text-sm font-bold text-[#0F382C] truncate leading-tight'>
            {isAdmin ? 'Admin Zone' : 'My Account'}
          </h2>
          <span className='text-[10px] font-medium text-gray-400 tracking-wider uppercase block truncate'>
            Blossom & DIY Craft
          </span>
        </div>
      </div>

      <div className='flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar pt-1'>
        {sidebarGroups.map((group) => (
          <div key={group.section} className='space-y-2'>
            <h3 className='text-[10px] font-bold uppercase tracking-widest text-gray-400 px-3 pb-1'>
              {group.section}
            </h3>

            <div className='space-y-1.5'>
              {group.links.map((link) => {
                const Icon = link.icon;
                const isActive =
                  link.href === '/admin' || link.href === '/account/profile'
                    ? pathname === link.href
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 ${
                      isActive
                        ? 'bg-[#0F382C] text-[#FAF7F2] font-bold shadow-xs'
                        : 'text-gray-600 font-medium hover:text-[#0F382C] hover:bg-pink-50/60'
                    }`}
                  >
                    <div className='flex items-center gap-3 min-w-0'>
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-[#D4AF37]' : 'text-gray-400'
                        }`}
                      />
                      <span className='truncate'>{link.name}</span>
                    </div>

                    {isActive ? (
                      <span className='w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0' />
                    ) : (
                      link.badge && (
                        <span className='px-2 py-0.5 rounded-full bg-[#D9777F] text-white text-[10px] font-extrabold shrink-0'>
                          {link.badge}
                        </span>
                      )
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className='h-16 flex items-center border-t border-gray-200 -mx-4 px-4 shrink-0 bg-white'>
        <div className='p-1.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between gap-2 w-full'>
          <div className='flex items-center gap-2 min-w-0'>
            <div className='w-8 h-8 rounded-lg bg-[#0F382C] text-[#D4AF37] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs'>
              {userInitial}
            </div>
            <div className='min-w-0 text-left'>
              <p className='text-xs font-bold text-[#0F382C] truncate leading-tight'>
                {session?.user?.name || (isAdmin ? 'Admin' : 'Customer')}
              </p>
              <p className='text-[10px] text-gray-400 capitalize font-medium truncate'>
                {userRole}
              </p>
            </div>
          </div>

          <button
            type='button'
            onClick={() => signOut({ callbackUrl: '/' })}
            title='Sign Out'
            className='p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0'
          >
            <LogOut className='w-4 h-4' />
          </button>
        </div>
      </div>
    </aside>
  );
}
