import { Suspense } from 'react';
import AddressesClient from './_client';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Saved Addresses | Blossom & DIY',
  description: 'Manage your saved delivery locations and shipping addresses.',
};

export default function SavedAddressesPage() {
  return (
    <Suspense
      fallback={
        <div className='p-8 text-center text-xs font-semibold text-gray-400 animate-pulse'>
          Loading Saved Addresses Directory...
        </div>
      }
    >
      <AddressesClient />
    </Suspense>
  );
}
