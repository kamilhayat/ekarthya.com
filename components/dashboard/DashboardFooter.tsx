'use client';

import { Flower2 } from 'lucide-react';
import RoleGuard from '@/components/auth/RoleGuard';

export default function DashboardFooter() {
  return (
    <footer className='h-16 bg-white border-t border-gray-200 px-4 sm:px-6 flex items-center justify-between text-xs text-gray-500 mt-auto shrink-0 shadow-xs'>
      <div className='flex items-center gap-2.5'>
        <div className='w-8 h-8 rounded-xl bg-[#0F382C] text-[#D4AF37] flex items-center justify-center shrink-0 shadow-xs'>
          <Flower2 className='w-4 h-4' />
        </div>
        <div className='flex items-center gap-1.5 font-bold text-[#0F382C]'>
          <span>Blossom & DIY</span>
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
        © {new Date().getFullYear()} Blossom & DIY Craft Co. All rights reserved.
      </div>
    </footer>
  );
}
