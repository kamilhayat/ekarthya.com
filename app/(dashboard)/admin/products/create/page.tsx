import { Suspense } from 'react';
import AdminProductCreateClient from './_client';

export default function AdminProductCreatePage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Create Product Studio...
        </div>
      }
    >
      <AdminProductCreateClient />
    </Suspense>
  );
}
