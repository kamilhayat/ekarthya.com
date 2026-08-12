import { Flower2, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AboutCTA() {
  return (
    <section className='max-container padding-container-sm py-10'>
      <div className='relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-600 via-primary-500 to-primary-700 p-8 sm:p-12 text-center text-white shadow-lg'>
        <div className='absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[20px_20px] pointer-events-none' />
        <div className='relative z-10 space-y-5 max-w-xl mx-auto'>
          <Sparkles className='w-8 h-8 text-secondary-300 mx-auto' />
          <h2 className='font-serif text-3xl sm:text-4xl font-bold tracking-tight'>
            Ready to find your perfect bloom?
          </h2>
          <p className='text-primary-100 text-sm font-medium leading-relaxed'>
            Browse our full collection of handcrafted bouquets, preserved cloches, and beginner DIY kits.
          </p>
          <Link
            href='/products'
            className='inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-white text-primary-600 font-bold text-sm hover:bg-primary-50 transition-all shadow-md'
          >
            <Flower2 className='w-4 h-4' /> Explore All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
