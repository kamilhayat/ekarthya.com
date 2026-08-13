import { Suspense } from 'react';
import { Metadata } from 'next';
import MyOrdersClient from './_client';

export const metadata: Metadata = {
  title: 'My Orders | Blossom & DIY',
  description: 'View and track your orders.',
};

export default function MyOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Your Orders...
        </div>
      }
    >
      <MyOrdersClient />
    </Suspense>
  );
}
