import { Suspense } from 'react';
import AdminCouponsClient from './_client';

export default function AdminCouponsPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Coupon Directory...
        </div>
      }
    >
      <AdminCouponsClient />
    </Suspense>
  );
}
