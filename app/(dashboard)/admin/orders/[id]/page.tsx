import { Suspense } from 'react';
import { Metadata } from 'next';
import AdminOrderDetailClient from './_client';

export const metadata: Metadata = {
  title: 'Order Details | Admin Dashboard',
  description: 'View and manage order details.',
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Order Details...
        </div>
      }
    >
      <AdminOrderDetailClient orderId={id} />
    </Suspense>
  );
}
