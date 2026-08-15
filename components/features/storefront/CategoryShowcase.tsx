import { Sparkles, Flower2, Layers } from 'lucide-react';
import Link from 'next/link';
import { getAllCategories } from '@/server/actions';
import { CategoryRecord } from '@/hooks/useCategories';

interface CategoryShowcaseProps {
  categories?: CategoryRecord[];
}

export default async function CategoryShowcase({
  categories: initialCategories,
}: CategoryShowcaseProps) {
  const categories =
    initialCategories ??
    (await getAllCategories({ limit: 100, isActive: true }))?.data ??
    [];

  const activeCategories = categories.filter((cat) => cat.isActive !== false);

  return (
    <section className='max-container padding-container-sm space-y-8'>
      <div className='text-center space-y-2 max-w-xl mx-auto'>
        <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Shop By
          Collection
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
          Browse By <span className='text-primary-500 italic'>Category</span>
        </h2>
        <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
          Find the perfect handcrafted bouquet, preserved cloche, or DIY craft
          kit for your moment.
        </p>
      </div>

      {activeCategories.length === 0 ? (
        <div className='text-center py-12 bg-white rounded-3xl border border-primary-100 p-6'>
          <Layers className='w-8 h-8 text-primary-400 mx-auto mb-2' />
          <h4 className='font-serif text-base font-bold text-gray-900'>
            No Categories Found
          </h4>
        </div>
      ) : (
        <div className='flex items-center justify-center gap-4 sm:gap-8 flex-wrap pt-2'>
          {activeCategories.map((cat) => (
            <Link
              key={cat._id}
              href={`/categories/${cat.slug || cat._id}`}
              className='group flex flex-col items-center text-center space-y-2.5 cursor-pointer max-w-27.5 sm:max-w-31.25'
            >
              <div className='relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 border-2 border-primary-100 group-hover:border-primary-500 transition-all duration-300 shadow-2xs group-hover:shadow-md bg-white shrink-0 group-hover:scale-105'>
                <div className='w-full h-full rounded-full overflow-hidden relative bg-gray-50'>
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out'
                    />
                  ) : (
                    <div className='w-full h-full bg-linear-to-br from-primary-50 to-amber-50 flex items-center justify-center text-primary-400'>
                      <Flower2 className='w-9 h-9 group-hover:scale-110 transition-transform' />
                    </div>
                  )}
                </div>
              </div>
              <span className='text-xs font-bold text-gray-800 group-hover:text-primary-600 transition-colors line-clamp-2 leading-tight px-1'>
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
