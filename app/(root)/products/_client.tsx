'use client';

import { useState } from 'react';
import ProductCard from '@/components/features/storefront/ProductCard';
import { ProductRecord } from '@/hooks/useProducts';
import { Search, SlidersHorizontal, Sparkles, Filter, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

interface CategoryRecord {
  _id: string;
  name: string;
  slug: string;
  productsCount?: number;
}

interface ProductsClientProps {
  initialProducts: ProductRecord[];
  categories: CategoryRecord[];
  currentCategory?: string;
  currentSearch?: string;
  currentSort?: string;
}

export default function ProductsClient({
  initialProducts,
  categories,
  currentCategory,
  currentSearch,
  currentSort,
}: ProductsClientProps) {
  const router = Router();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(currentSearch || '');
  const [selectedCategory, setSelectedCategory] = useState(currentCategory || 'all');
  const [sortBy, setSortBy] = useState(currentSort || 'newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const updateFilters = (newCategory?: string, newSort?: string, newSearch?: string) => {
    const params = new URLSearchParams(searchParams.toString());

    const cat = newCategory !== undefined ? newCategory : selectedCategory;
    const sort = newSort !== undefined ? newSort : sortBy;
    const search = newSearch !== undefined ? newSearch : searchTerm;

    if (cat && cat !== 'all') {
      params.set('category', cat);
    } else {
      params.delete('category');
    }

    if (sort && sort !== 'newest') {
      params.set('sort', sort);
    } else {
      params.delete('sort');
    }

    if (search.trim()) {
      params.set('search', search.trim());
    } else {
      params.delete('search');
    }

    router.push(`/products?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters(undefined, undefined, searchTerm);
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    updateFilters(catId, undefined, undefined);
    setMobileFilterOpen(false);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSortBy(val);
    updateFilters(undefined, val, undefined);
  };

  // Local sorting if server filter is basic
  let displayedProducts = [...initialProducts];
  if (sortBy === 'price-asc') {
    displayedProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    displayedProducts.sort((a, b) => b.price - a.price);
  }

  return (
    <div className='max-w-7xl mx-auto space-y-8'>
      {/* Header Banner */}
      <div className='text-center space-y-3 pt-4 pb-2'>
        <div className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0EC] text-[#0F382C] text-xs font-bold uppercase tracking-widest'>
          <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' /> Artisanal Collection
        </div>
        <h1 className='font-serif text-3xl sm:text-5xl font-bold text-[#0F382C] tracking-tight'>
          Botanical & DIY Creations
        </h1>
        <p className='text-sm sm:text-base text-gray-600 max-w-xl mx-auto font-light'>
          Discover handcrafted floral designs, long-lasting preserved cloches, and luxury DIY crafting kits.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className='bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4'>
        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className='relative w-full md:w-80'>
          <input
            type='text'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder='Search arrangements, DIY kits...'
            className='w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F382C]/20 focus:border-[#0F382C] transition-all'
          />
          <Search className='w-4 h-4 text-gray-400 absolute left-3.5 top-3.5' />
          {searchTerm && (
            <button
              type='button'
              onClick={() => {
                setSearchTerm('');
                updateFilters(undefined, undefined, '');
              }}
              className='absolute right-3 top-3 text-gray-400 hover:text-gray-600'
            >
              <X className='w-4 h-4' />
            </button>
          )}
        </form>

        {/* Mobile Filter Toggle & Sort Controls */}
        <div className='flex items-center justify-between w-full md:w-auto gap-3'>
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className='md:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold'
          >
            <Filter className='w-4 h-4' />
            Categories
          </button>

          <div className='flex items-center gap-2 ml-auto'>
            <span className='text-xs font-semibold text-gray-500 hidden sm:inline'>Sort by:</span>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className='px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#0F382C]/20 cursor-pointer'
            >
              <option value='newest'>Newest Arrivals</option>
              <option value='price-asc'>Price: Low to High</option>
              <option value='price-desc'>Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Bar (Desktop) */}
      <div className='hidden md:flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none'>
        <button
          onClick={() => handleCategorySelect('all')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#0F382C] text-white shadow-md'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          All Items ({initialProducts.length})
        </button>

        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => handleCategorySelect(cat._id)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat._id
                ? 'bg-[#0F382C] text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat.name}
            {cat.productsCount !== undefined && ` (${cat.productsCount})`}
          </button>
        ))}
      </div>

      {/* Mobile Category Sheet */}
      {mobileFilterOpen && (
        <div className='md:hidden bg-white p-4 rounded-2xl border border-gray-100 shadow-lg space-y-2'>
          <div className='flex items-center justify-between font-bold text-sm text-gray-900 border-b pb-2 mb-2'>
            <span>Select Category</span>
            <button onClick={() => setMobileFilterOpen(false)} className='p-1 text-gray-500'>
              <X className='w-4 h-4' />
            </button>
          </div>
          <div className='flex flex-wrap gap-2'>
            <button
              onClick={() => handleCategorySelect('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedCategory === 'all'
                  ? 'bg-[#0F382C] text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => handleCategorySelect(cat._id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedCategory === cat._id
                    ? 'bg-[#0F382C] text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Products Grid */}
      {displayedProducts.length > 0 ? (
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
          {displayedProducts.map((product) => (
            <ProductCard key={product._id} rec={product} />
          ))}
        </div>
      ) : (
        <div className='bg-white rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto my-12 border border-gray-100 shadow-sm'>
          <div className='w-16 h-16 rounded-full bg-pink-50 text-[#D9777F] flex items-center justify-center mx-auto text-2xl font-serif'>
            🌸
          </div>
          <h3 className='font-serif text-xl font-bold text-gray-900'>No Products Found</h3>
          <p className='text-sm text-gray-500 font-light'>
            We couldn't find any items matching your selected criteria or search term.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              router.push('/products');
            }}
            className='px-6 py-2.5 rounded-xl bg-[#0F382C] text-white text-xs font-bold hover:bg-[#154E3E] transition-colors cursor-pointer'
          >
            Clear Filters & View All
          </button>
        </div>
      )}
    </div>
  );
}

function Router() {
  return useRouter();
}
