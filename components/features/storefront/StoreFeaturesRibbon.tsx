import { Truck, HeartHandshake, ShieldCheck } from 'lucide-react';

export default function StoreFeaturesRibbon() {
  return (
    <section className='max-container padding-container-sm'>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 p-8 rounded-3xl bg-white border border-primary-100 shadow-sm'>
        <div className='flex items-center gap-4 p-2'>
          <div className='w-12 h-12 rounded-2xl bg-primary-50 text-primary-500 border border-primary-100 flex items-center justify-center shrink-0 shadow-2xs'>
            <Truck className='w-6 h-6' />
          </div>
          <div>
            <h4 className='font-serif text-base font-bold text-gray-900'>Express Delivery</h4>
            <p className='text-xs text-gray-500 font-medium'>Same day delivery for fresh flower bouquets across metro cities.</p>
          </div>
        </div>

        <div className='flex items-center gap-4 p-2'>
          <div className='w-12 h-12 rounded-2xl bg-secondary-50 text-secondary-500 border border-secondary-100 flex items-center justify-center shrink-0 shadow-2xs'>
            <HeartHandshake className='w-6 h-6' />
          </div>
          <div>
            <h4 className='font-serif text-base font-bold text-gray-900'>Handmade With Care</h4>
            <p className='text-xs text-gray-500 font-medium'>Every bouquet & DIY kit is individually crafted by skilled artisans.</p>
          </div>
        </div>

        <div className='flex items-center gap-4 p-2'>
          <div className='w-12 h-12 rounded-2xl bg-primary-50 text-primary-500 border border-primary-100 flex items-center justify-center shrink-0 shadow-2xs'>
            <ShieldCheck className='w-6 h-6' />
          </div>
          <div>
            <h4 className='font-serif text-base font-bold text-gray-900'>100% Quality Guaranteed</h4>
            <p className='text-xs text-gray-500 font-medium'>Preserved blooms last up to 3 years without water or maintenance.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
