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
    <div className='bg-[#0F382C] text-white text-[11px] font-medium py-1.5 px-4 text-center tracking-wide flex items-center justify-center gap-4 transition-all'>
      <span className='hidden sm:inline-flex items-center gap-1 text-[#D4AF37]'>
        <Truck className='w-3.5 h-3.5' /> Free Express Shipping over {currencySymbol}{freeShippingMinAmount}
      </span>
      <span className='hidden sm:inline text-emerald-600'>•</span>
      <span className='flex items-center gap-1'>
        <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' />{' '}
        {announcementText ? (
          <span>{announcementText}</span>
        ) : (
          <>Use Code: <strong className='text-[#FF9EAA] font-bold'>BLOSSOM15</strong> for 15% OFF</>
        )}
      </span>
    </div>
  );
}
