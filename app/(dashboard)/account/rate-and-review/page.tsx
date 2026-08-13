import { Suspense } from 'react';
import { Metadata } from 'next';
import RateAndReviewClient from './_client';

export const metadata: Metadata = {
  title: 'Rate & Review | Ekarthya',
  description: 'Rate and review products from your delivered orders.',
};

export default function RateAndReviewPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Reviews...
        </div>
      }
    >
      <RateAndReviewClient />
    </Suspense>
  );
}
