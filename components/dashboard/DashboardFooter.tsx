'use client';

import { Flower2 } from 'lucide-react';
import RoleGuard from '@/components/auth/RoleGuard';

export default function DashboardFooter() {
  return (
    <footer className='h-14 bg-white border-t border-gray-100 px-4 sm:px-6 flex items-center justify-between text-xs text-gray-500 mt-auto shrink-0 shadow-xs'>
      <div className='flex items-center gap-2.5'>
        <img
          src='/logo.jpg'
          alt='Ekarthya'
          className='h-8 w-auto object-contain rounded-full shadow-xs shrink-0'
        />
        <div className='flex items-center gap-1.5 font-bold text-primary-600'>
          <span>Ekarthya</span>
          <span className='text-gray-300 font-light'>—</span>
          <RoleGuard
            allowedRoles={['admin']}
            fallback={
              <span className='text-gray-400 font-medium'>Customer Portal</span>
            }
          >
            <span className='text-gray-400 font-medium'>Admin Zone</span>
          </RoleGuard>
        </div>
      </div>
      <div className='text-gray-400 font-medium hidden sm:block'>
        © {new Date().getFullYear()} Ekarthya Handmade & DIY Crafts. All rights reserved.
      </div>
    </footer>
  );
}
