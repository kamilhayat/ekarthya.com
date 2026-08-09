import { Suspense } from 'react';
import AdminProductEditClient from './_client';

export default async function AdminProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;

  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Product Studio...
        </div>
      }
    >
      <AdminProductEditClient productId={resolvedParams.id} />
    </Suspense>
  );
}
