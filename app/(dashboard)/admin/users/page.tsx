import { Suspense } from 'react';
import AdminUsersClient from './_client';

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Users Directory...
        </div>
      }
    >
      <AdminUsersClient />
    </Suspense>
  );
}
