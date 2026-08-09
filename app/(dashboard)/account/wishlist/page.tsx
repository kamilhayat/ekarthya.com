import { Suspense } from 'react';
import WishlistClient from './_client';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Wishlist | Blossom & DIY',
  description: 'View and manage your saved favorite floral creations and DIY kits.',
};

export default function WishlistPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Wishlist Directory...
        </div>
      }
    >
      <WishlistClient />
    </Suspense>
  );
}
