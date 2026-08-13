import { Suspense } from 'react';
import { Metadata } from 'next';
import MyOrderDetailClient from './_client';

export const metadata: Metadata = {
  title: 'Order Details | Blossom & DIY',
  description: 'View your order details and tracking status.',
};

export default async function MyOrderDetailPage({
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
      <MyOrderDetailClient orderId={id} />
    </Suspense>
  );
}
