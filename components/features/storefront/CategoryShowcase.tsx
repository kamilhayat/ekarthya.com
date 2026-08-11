'use client';

import { Sparkles, Flower2, Layers } from 'lucide-react';
import Link from 'next/link';
import { useCategories } from '@/hooks/useCategories';

export default function CategoryShowcase() {
  const { data: categoriesData, isLoading } = useCategories();
  const categories = categoriesData?.data || [];

  return (
    <section className='max-container padding-container-sm space-y-8'>
      {/* Section Header */}
      <div className='text-center space-y-2 max-w-xl mx-auto'>
        <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Browse By Category
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
          Explore Our <span className='text-primary-500 italic'>Collections</span>
        </h2>
        <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
          Find the perfect handcrafted bouquet, preserved cloche, or DIY craft kit for your moment.
        </p>
      </div>

      {/* Clean Aesthetic Categories Grid (Image + Category Name Only) */}
      {isLoading ? (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='h-48 sm:h-56 rounded-3xl bg-gray-100 animate-pulse' />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className='text-center py-12 bg-white rounded-3xl border border-primary-100 p-6'>
          <Layers className='w-8 h-8 text-primary-400 mx-auto mb-2' />
          <h4 className='font-serif text-base font-bold text-gray-900'>No Categories Found</h4>
        </div>
      ) : (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6'>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/categories/${cat._id}`}
              className='group relative rounded-3xl overflow-hidden bg-gray-100 border border-primary-100/70 shadow-2xs hover:shadow-xl hover:border-primary-300 transition-all duration-500 h-48 sm:h-56 block'
            >
              {/* Full Category Cover Image */}
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className='w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out'
                />
              ) : (
                <div className='w-full h-full bg-linear-to-br from-primary-100 via-stone-100 to-amber-50 flex items-center justify-center text-primary-300'>
                  <Flower2 className='w-12 h-12 group-hover:scale-110 transition-transform' />
                </div>
              )}

              {/* Gradient Vignette Overlay */}
              <div className='absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent group-hover:from-black/85 transition-colors duration-300' />

              {/* Category Name Label (Bottom Overlay) */}
              <div className='absolute bottom-0 inset-x-0 p-4 sm:p-5 text-center z-10'>
                <h3 className='font-serif text-base sm:text-lg font-bold text-white tracking-wide group-hover:text-primary-200 transition-colors drop-shadow-md'>
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
