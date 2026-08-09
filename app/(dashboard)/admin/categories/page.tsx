import { Suspense } from 'react';
import AdminCategoriesClient from './_client';

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Categories Directory...
        </div>
      }
    >
      <AdminCategoriesClient />
    </Suspense>
  );
}
