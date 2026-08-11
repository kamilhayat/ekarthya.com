'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Store,
  Mail,
  Phone,
  Truck,
  Megaphone,
  AlertTriangle,
  ShieldCheck,
  DollarSign,
  CheckCircle2,
} from 'lucide-react';
import HeadingBar from '@/components/dashboard/HeadingBar';
import {
  PrimaryInput,
  PrimaryTextarea,
  PrimaryToggle,
  PrimarySelect,
} from '@/components/forms';
import SubmitButton from '@/components/misc/SubmitButton';
import { storeSettingsSchema, StoreSettingsFormData } from '@/server/schemas';
import {
  useStoreSettings,
  useUpdateStoreSettings,
} from '@/hooks/useSettings';

export default function AdminSettingsClient() {
  const { data: settings, isLoading } = useStoreSettings();
  const updateSettingsMutation = useUpdateStoreSettings();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<StoreSettingsFormData>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeName: 'Blossom & DIY Craft Co',
      supportEmail: 'support@blossomcraft.com',
      supportPhone: '+91 98765 43210',
      currencySymbol: '₹',
      freeShippingMinAmount: 999,
      standardShippingFee: 99,
      announcementText:
        '🌸 Fresh Handmade Floral Bouquets Delivered Across India! Free Delivery on ₹999+',
      isAnnouncementActive: true,
      maintenanceMode: false,
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        storeName: settings.storeName,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        currencySymbol: settings.currencySymbol || '₹',
        freeShippingMinAmount: settings.freeShippingMinAmount ?? 999,
        standardShippingFee: settings.standardShippingFee ?? 99,
        announcementText: settings.announcementText || '',
        isAnnouncementActive: settings.isAnnouncementActive ?? true,
        maintenanceMode: settings.maintenanceMode ?? false,
      });
    }
  }, [settings, reset]);

  const onSubmit = (data: StoreSettingsFormData) => {
    updateSettingsMutation.mutate(data);
  };

  const isPending = updateSettingsMutation.isPending || isSubmitting;

  if (isLoading) {
    return (
      <div className='p-12 text-center text-xs font-semibold text-gray-400 animate-pulse'>
        Loading Store Settings Configuration...
      </div>
    );
  }

  return (
    <div className='space-y-6 max-w-6xl pb-8'>
      <HeadingBar
        title='Store Settings'
        description='Configure your online store identity, delivery rules, header announcements, and site availability.'
      />

      <form onSubmit={handleSubmit(onSubmit)} className='space-y-6 text-xs font-medium'>
        {/* 2-Column Clean Grid Layout */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 items-start'>
          {/* Card 1: Store Profile & Identity */}
          <div className='bg-white rounded-2xl border border-gray-200/80 shadow-2xs p-6 space-y-4'>
            <div className='flex items-center justify-between pb-3 border-b border-gray-100'>
              <div className='flex items-center gap-3'>
                <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
                  <Store className='w-4.5 h-4.5 text-secondary-400' />
                </div>
                <div>
                  <h3 className='font-serif text-base font-bold text-primary-700'>
                    Store Profile & Contact
                  </h3>
                  <p className='text-gray-400 text-[11px] font-medium'>
                    Basic identity & support contact details.
                  </p>
                </div>
              </div>
              <span className='px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold flex items-center gap-1'>
                <CheckCircle2 className='w-3 h-3 text-emerald-600' />
                Live
              </span>
            </div>

            <PrimaryInput<StoreSettingsFormData>
              control={control}
              name='storeName'
              label='Store Name'
              icon={Store}
              required
              placeholder='e.g. Blossom & DIY Craft Co'
            />

            <PrimarySelect<StoreSettingsFormData>
              control={control}
              name='currencySymbol'
              label='Currency Symbol'
              icon={DollarSign}
              required
              options={[
                { label: 'Indian Rupee (₹)', value: '₹' },
                { label: 'US Dollar ($)', value: '$' },
                { label: 'Euro (€)', value: '€' },
              ]}
            />

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <PrimaryInput<StoreSettingsFormData>
                control={control}
                name='supportEmail'
                label='Support Email'
                icon={Mail}
                type='email'
                required
                placeholder='support@blossomcraft.com'
              />

              <PrimaryInput<StoreSettingsFormData>
                control={control}
                name='supportPhone'
                label='Support Phone'
                icon={Phone}
                required
                placeholder='+91 98765 43210'
              />
            </div>
          </div>

          {/* Card 2: Shipping Rules */}
          <div className='bg-white rounded-2xl border border-gray-200/80 shadow-2xs p-6 space-y-4'>
            <div className='flex items-center gap-3 pb-3 border-b border-gray-100'>
              <div className='w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-emerald-700 shrink-0 shadow-2xs'>
                <Truck className='w-4.5 h-4.5 text-emerald-700' />
              </div>
              <div>
                <h3 className='font-serif text-base font-bold text-primary-700'>
                  Shipping Rules
                </h3>
                <p className='text-gray-400 text-[11px] font-medium'>
                  Delivery minimums and shipping charges.
                </p>
              </div>
            </div>

            <PrimaryInput<StoreSettingsFormData>
              control={control}
              name='freeShippingMinAmount'
              label='Free Shipping Threshold (₹)'
              type='number'
              required
              placeholder='999'
            />

            <PrimaryInput<StoreSettingsFormData>
              control={control}
              name='standardShippingFee'
              label='Standard Shipping Fee (₹)'
              type='number'
              required
              placeholder='99'
            />
          </div>

          {/* Card 3: Header Announcement */}
          <div className='bg-white rounded-2xl border border-gray-200/80 shadow-2xs p-6 space-y-4'>
            <div className='flex items-center gap-3 pb-3 border-b border-gray-100'>
              <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
                <Megaphone className='w-4.5 h-4.5 text-secondary-400' />
              </div>
              <div>
                <h3 className='font-serif text-base font-bold text-primary-700'>
                  Header Announcement
                </h3>
                <p className='text-gray-400 text-[11px] font-medium'>
                  Promotional header banner message.
                </p>
              </div>
            </div>

            <PrimaryTextarea<StoreSettingsFormData>
              control={control}
              name='announcementText'
              label='Announcement Message'
              icon={Megaphone}
              rows={2}
              placeholder='🌸 Fresh Handmade Floral Bouquets Delivered Across India!'
            />

            <PrimaryToggle<StoreSettingsFormData>
              control={control}
              name='isAnnouncementActive'
              label='Show Top Announcement Banner'
            />
          </div>

          {/* Card 4: Store Maintenance Mode */}
          <div className='bg-white rounded-2xl border border-rose-100 shadow-2xs p-6 space-y-4'>
            <div className='flex items-center gap-3 pb-3 border-b border-gray-100'>
              <div className='w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center font-bold text-rose-600 shrink-0 shadow-2xs'>
                <AlertTriangle className='w-4.5 h-4.5 text-rose-600' />
              </div>
              <div>
                <h3 className='font-serif text-base font-bold text-primary-700'>
                  Store Maintenance
                </h3>
                <p className='text-gray-400 text-[11px] font-medium'>
                  Pause ordering during site updates.
                </p>
              </div>
            </div>

            <div className='p-4 rounded-xl border border-rose-100 bg-rose-50/40 space-y-2'>
              <PrimaryToggle<StoreSettingsFormData>
                control={control}
                name='maintenanceMode'
                label='Enable Maintenance Mode'
              />
              <p className='text-[11px] text-rose-600 font-medium leading-relaxed flex items-center gap-1.5 pt-1'>
                <AlertTriangle className='w-3.5 h-3.5 text-rose-600 shrink-0' />
                <span>
                  Disables customer checkout and displays maintenance screen.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Single Floating Save All Settings Action Bar */}
        <div className='flex items-center justify-between p-4 px-6 rounded-2xl bg-white border border-gray-200/80 shadow-lg sticky bottom-4 z-20'>
          <div className='flex items-center gap-2 text-emerald-700 text-xs font-bold'>
            <ShieldCheck className='w-4 h-4 text-emerald-600' />
            <span>Store configurations encrypted & synced</span>
          </div>

          <SubmitButton
            isLoading={isPending}
            text='Save All Settings'
            className='w-auto px-6 py-2.5 rounded-xl text-xs font-bold bg-primary-500 text-white hover:bg-primary-600 shadow-xs mt-0'
          />
        </div>
      </form>
    </div>
  );
}
