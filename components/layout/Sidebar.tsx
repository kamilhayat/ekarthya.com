'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Flower2, LogOut, X } from 'lucide-react';
import {
  ADMIN_SIDEBAR_GROUPS,
  CUSTOMER_SIDEBAR_GROUPS,
} from '@/constants/admin';
import { useSidebarStore } from '@/store/sidebarStore';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const setCollapsed = useSidebarStore((state) => state.setCollapsed);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const userRole = ((session?.user as any)?.role || 'customer') as string;
  const isAdmin = userRole === 'admin';

  const sidebarGroups = [...ADMIN_SIDEBAR_GROUPS, ...CUSTOMER_SIDEBAR_GROUPS];

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : 'U';

  // Toggle drawer when screen is mobile and isCollapsed state changes
  useEffect(() => {
    if (window.innerWidth < 768) {
      // Toggle drawer state on mobile menu click
      setMobileDrawerOpen((prev) => !prev);
    }
  }, [isCollapsed]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop Sidebar (visible on md screens and up) */}
      <aside
        className={`hidden md:flex ${
          isCollapsed ? 'w-19 p-2.5' : 'w-60 p-4'
        } bg-white border-r border-gray-200 flex-col justify-between h-screen sticky top-0 shrink-0 pb-0 space-y-4 shadow-sm z-30 overflow-hidden transition-all duration-300`}
      >
        <div className='flex items-center gap-3 pb-3 border-b border-gray-100 shrink-0'>
          <div className='w-9.5 h-9.5 rounded-xl bg-[#0F382C] flex items-center justify-center text-[#D4AF37] shadow-sm shrink-0 mx-auto'>
            <Flower2 className='w-5 h-5' />
          </div>
          {!isCollapsed && (
            <div className='min-w-0'>
              <h2 className='font-serif text-sm font-bold text-[#0F382C] truncate leading-tight'>
                {isAdmin ? 'Admin Zone' : 'My Account'}
              </h2>
              <span className='text-[10px] font-medium text-gray-400 tracking-wider uppercase block truncate'>
                Blossom & DIY Craft
              </span>
            </div>
          )}
        </div>

        <div className='flex-1 overflow-y-auto space-y-5 pr-0.5 custom-scrollbar pt-1'>
          {sidebarGroups.map((group) => (
            <div key={group.section} className='space-y-2'>
              {!isCollapsed ? (
                <h3 className='text-[10px] font-bold uppercase tracking-widest text-gray-400 px-3 pb-1'>
                  {group.section}
                </h3>
              ) : (
                <div className='h-px bg-gray-100 mx-2 my-1' />
              )}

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
                      title={isCollapsed ? link.name : undefined}
                      className={`flex items-center ${
                        isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3.5 py-2.5'
                      } rounded-xl text-xs transition-all duration-200 ${
                        isActive
                          ? 'bg-[#0F382C] text-[#FAF7F2] font-bold shadow-xs'
                          : 'text-gray-600 font-medium hover:text-[#0F382C] hover:bg-pink-50/60'
                      }`}
                    >
                      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} min-w-0`}>
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-[#D4AF37]' : 'text-gray-400'
                          }`}
                        />
                        {!isCollapsed && <span className='truncate'>{link.name}</span>}
                      </div>

                      {!isCollapsed &&
                        (isActive ? (
                          <span className='w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0' />
                        ) : (
                          link.badge && (
                            <span className='px-2 py-0.5 rounded-full bg-[#D9777F] text-white text-[10px] font-extrabold shrink-0'>
                              {link.badge}
                            </span>
                          )
                        ))}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className='py-3 flex items-center justify-between px-4 border-t border-gray-200 shrink-0 bg-white'>
          <div className='flex items-center gap-2 min-w-0'>
            <div className='w-8 h-8 rounded-lg bg-[#0F382C] text-[#D4AF37] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs'>
              {userInitial}
            </div>
            {!isCollapsed && (
              <div className='min-w-0 text-left'>
                <p className='text-xs font-bold text-[#0F382C] truncate leading-tight'>
                  {session?.user?.name || (isAdmin ? 'Admin' : 'Customer')}
                </p>
                <p className='text-[10px] text-gray-400 capitalize font-medium truncate'>
                  {userRole}
                </p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              type='button'
              onClick={() => signOut({ callbackUrl: '/' })}
              title='Sign Out'
              className='p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0'
            >
              <LogOut className='w-4 h-4' />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Slide-in Drawer from Left */}
      {mobileDrawerOpen && (
        <div className='md:hidden fixed inset-0 z-50 flex'>
          {/* Overlay Backdrop */}
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className='fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity'
          />

          {/* Left Slide Panel */}
          <div className='relative bg-white w-72 h-full flex flex-col justify-between p-4 shadow-2xl z-10 animate-in slide-in-from-left duration-300'>
            {/* Top Logo & Close */}
            <div className='flex items-center justify-between pb-3 border-b border-gray-100'>
              <div className='flex items-center gap-3'>
                <div className='w-9 h-9 rounded-xl bg-[#0F382C] flex items-center justify-center text-[#D4AF37] shadow-sm'>
                  <Flower2 className='w-5 h-5' />
                </div>
                <div>
                  <h2 className='font-serif text-sm font-bold text-[#0F382C] leading-tight'>
                    {isAdmin ? 'Admin Zone' : 'My Account'}
                  </h2>
                  <span className='text-[10px] font-medium text-gray-400 tracking-wider uppercase block'>
                    Blossom & DIY
                  </span>
                </div>
              </div>

              <button
                type='button'
                onClick={() => setMobileDrawerOpen(false)}
                className='p-1.5 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors'
              >
                <X className='w-4 h-4' />
              </button>
            </div>

            {/* Links List */}
            <div className='flex-1 overflow-y-auto space-y-5 py-4 custom-scrollbar'>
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
                          onClick={() => setMobileDrawerOpen(false)}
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

            {/* User Profile & Sign out in Drawer Bottom */}
            <div className='pt-3 border-t border-gray-100 flex items-center justify-between'>
              <div className='flex items-center gap-2.5 min-w-0'>
                <div className='w-9 h-9 rounded-xl bg-[#0F382C] text-[#D4AF37] font-bold text-xs flex items-center justify-center shrink-0 shadow-sm'>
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
                onClick={() => {
                  setMobileDrawerOpen(false);
                  signOut({ callbackUrl: '/' });
                }}
                className='p-2 rounded-xl text-red-500 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer shrink-0'
              >
                <LogOut className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
