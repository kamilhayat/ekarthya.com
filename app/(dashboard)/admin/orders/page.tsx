import { Suspense } from 'react';
import { Metadata } from 'next';
import AdminOrdersClient from './_client';

export const metadata: Metadata = {
  title: 'Orders | Admin Dashboard',
  description: 'Manage customer orders and fulfillment status.',
};

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Orders Directory...
        </div>
      }
    >
      <AdminOrdersClient />
    </Suspense>
  );
}
