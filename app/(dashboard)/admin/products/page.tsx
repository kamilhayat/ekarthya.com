import { Suspense } from 'react';
import AdminProductsClient from './_client';

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Products Directory...
        </div>
      }
    >
      <AdminProductsClient />
    </Suspense>
  );
}
