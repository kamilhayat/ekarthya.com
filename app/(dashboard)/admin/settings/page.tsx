import { Suspense } from 'react';
import AdminSettingsClient from './_client';

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Store Settings Directory...
        </div>
      }
    >
      <AdminSettingsClient />
    </Suspense>
  );
}
