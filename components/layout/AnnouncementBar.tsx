'use client';

import { useStoreSettings } from '@/hooks/useSettings';
import { Truck, Sparkles } from 'lucide-react';

export default function AnnouncementBar() {
  const { data: storeSettings } = useStoreSettings();

  const freeShippingMinAmount = storeSettings?.freeShippingMinAmount ?? 999;
  const currencySymbol = storeSettings?.currencySymbol || '₹';
  const announcementText = storeSettings?.announcementText;
  const isAnnouncementActive = storeSettings?.isAnnouncementActive ?? true;

  if (!isAnnouncementActive) return null;

  return (
    <div className='bg-primary-700 text-white text-[11px] font-medium py-1.5 px-4 text-center tracking-wide flex items-center justify-center gap-4 transition-all border-b border-primary-800/40'>
      <span className='hidden sm:inline-flex items-center gap-1 text-secondary-500 font-bold'>
        <Truck className='w-3.5 h-3.5' /> Free Express Shipping over {currencySymbol}{freeShippingMinAmount}
      </span>
      <span className='hidden sm:inline text-primary-600'>•</span>
      <span className='flex items-center gap-1'>
        <Sparkles className='w-3.5 h-3.5 text-secondary-500' />{' '}
        {announcementText ? (
          <span>{announcementText}</span>
        ) : (
          <>Use Code: <strong className='text-primary-300 font-bold'>BLOSSOM15</strong> for 15% OFF</>
        )}
      </span>
    </div>
  );
}
