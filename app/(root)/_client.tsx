'use client';

import ProductCard from '@/components/features/storefront/ProductCard';
import { Sparkles, Flower2, Truck } from 'lucide-react';
import Link from 'next/link';
import { ProductRecord } from '@/hooks/useProducts';

interface StorefrontClientProps {
  products: ProductRecord[];
}

export default function StorefrontClient({ products }: StorefrontClientProps) {
  return (
    <div className='space-y-16'>
      {/* Product Catalog */}
      <section
        id='catalog'
        className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24'
      >
        {/* Section Header */}
        <div className='text-center space-y-3 max-w-2xl mx-auto'>
          <span className='text-xs font-bold text-[#D9777F] uppercase tracking-widest flex items-center justify-center gap-1'>
            <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' /> Handcrafted With Love
          </span>
          <h2 className='font-serif text-3xl sm:text-4xl font-bold text-[#0F382C]'>
            Explore Our Botanical & DIY Collection
          </h2>
          <p className='text-sm text-gray-500'>
            Handpicked blooms, preserved floral cloches, and artisanal DIY craft
            kits delivered to your doorstep.
          </p>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className='text-center py-16 bg-white/50 rounded-3xl border border-pink-100 p-8 space-y-3 shadow-2xs'>
            <Flower2 className='w-10 h-10 text-[#D9777F] mx-auto animate-pulse' />
            <h3 className='font-serif text-xl font-bold text-gray-800'>No items available</h3>
            <p className='text-xs text-gray-500'>Check back soon for new floral arrivals.</p>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4'>
            {products.map((rec) => (
              <ProductCard key={rec._id} rec={rec} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12'>
        <div className='p-8 sm:p-12 rounded-3xl bg-linear-to-brrom-[#0F382C] via-[#1E5041] to-[#0F382C] text-[#FAF7F2] shadow-2xl relative overflow-hidden'>
          <div className='relative z-10 max-w-xl space-y-4'>
            <span className='px-3.5 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#D4AF37] border border-white/20 inline-block'>
              Free Personalization Included
            </span>
            <h3 className='font-serif text-3xl sm:text-4xl font-bold leading-tight'>
              Every Flower Tells A Story. Make Yours Unforgettable.
            </h3>
            <p className='text-sm text-emerald-100/80 leading-relaxed'>
              Add your handwritten gift note, choose custom satin ribbons, and
              track your bouquet's live progress from arrangement to delivery.
            </p>
            <div className='pt-2 flex flex-wrap gap-4'>
              <Link
                href='/track'
                className='px-6 py-3 rounded-full btn-primary text-sm font-semibold flex items-center gap-2 shadow-lg'
              >
                <Truck className='w-4 h-4' /> Track Order Status
              </Link>
            </div>
          </div>
          <div className='absolute inset-0 bg-linear-to-br from-pink-100/40 via-amber-50/30 to-pink-50/50' />
          <div className='absolute inset-0 bg-[radial-gradient(#D9777F_0.75px,transparent_0.75px)] bg-size-[16px_16px] opacity-15' />
        </div>
      </section>
    </div>
  );
}
