import { Suspense } from 'react';
import { Metadata } from 'next';
import AdminPaymentsClient from './_client';

export const metadata: Metadata = {
  title: 'Payments & Transactions | Admin | Ekarthya',
  description: 'Manage online Razorpay payments, Cash on Delivery collections, and financial transactions.',
};

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Payments Dashboard...
        </div>
      }
    >
      <AdminPaymentsClient />
    </Suspense>
  );
}
