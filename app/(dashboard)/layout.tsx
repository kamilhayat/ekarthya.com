'use client';

import Sidebar from '@/components/layout/Sidebar';
import DashboardNavbar from '@/components/dashboard/DashboardNavbar';
import DashboardFooter from '@/components/dashboard/DashboardFooter';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='min-h-screen flex bg-[#FAF7F2]'>
      <Sidebar />
      <div className='flex-1 flex flex-col justify-between min-w-0 min-h-screen transition-all duration-300'>
        <DashboardNavbar />
        <main className='flex-1 p-2 sm:p-4 w-full mx-auto'>
          {children}
        </main>
        <DashboardFooter />
      </div>
    </div>
  );
}
