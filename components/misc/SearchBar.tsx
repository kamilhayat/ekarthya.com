'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, Sparkles, ArrowRight, Flower2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
  onSearch?: (query: string) => void;
}

const POPULAR_TAGS = [
  'Velvet Rose',
  'Peony Bouquet',
  'Botanical Frame DIY',
  'Eternal Flower Dome',
  'Macrame Hanger',
];

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (onSearch) {
      onSearch(query);
    } else {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    }
    setIsOpen(false);
  };

  const handleTagClick = (tag: string) => {
    setQuery(tag);
    if (onSearch) {
      onSearch(tag);
    } else {
      router.push(`/products?search=${encodeURIComponent(tag)}`);
    }
    setIsOpen(false);
  };

  return (
    <>
      {/* Search Bar Trigger Element */}
      <div>
        {/* Desktop Full Input Pill */}
        <div
          onClick={() => setIsOpen(true)}
          className='hidden sm:flex relative items-center w-36 sm:w-48 lg:w-56 cursor-pointer group'
        >
          <Search className='w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 group-hover:text-[#0F382C] transition-colors' />
          <div className='w-full pl-9 pr-3 py-2 rounded-full bg-pink-50/80 border border-pink-200/80 text-xs sm:text-sm text-gray-500 font-medium shadow-2xs group-hover:border-[#0F382C]/40 group-hover:bg-white transition-all truncate select-none'>
            Search collection...
          </div>
        </div>

        {/* Mobile Icon-Only Button with Styled Background Pill */}
        <button
          type='button'
          onClick={() => setIsOpen(true)}
          className='sm:hidden p-2.5 rounded-2xl bg-pink-50/80 hover:bg-pink-100 text-[#0F382C] border border-pink-100 transition-all cursor-pointer flex items-center justify-center shadow-2xs'
          title='Search'
        >
          <Search className='w-4.5 h-4.5' />
        </button>
      </div>

      {/* Rich Search Modal Layer */}
      <AnimatePresence>
        {isOpen && (
          <div className='fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 sm:px-6'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className='fixed inset-0 bg-black/50 backdrop-blur-md'
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className='relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 border border-pink-100'
            >
              <div className='flex items-center justify-between pb-4 border-b border-pink-100'>
                <div className='flex items-center gap-2'>
                  <div className='p-2 rounded-xl bg-pink-100 text-[#D9777F]'>
                    <Flower2 className='w-5 h-5' />
                  </div>
                  <div>
                    <h3 className='font-serif text-lg font-bold text-[#0F382C]'>
                      Search Collection
                    </h3>
                    <p className='text-xs text-gray-500'>
                      Find fresh flower bouquets & DIY craft kits
                    </p>
                  </div>
                </div>

                <button
                  type='button'
                  onClick={() => setIsOpen(false)}
                  className='p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer'
                >
                  <X className='w-5 h-5' />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className='mt-6 relative'>
                <Search className='w-5 h-5 text-[#D9777F] absolute left-4 top-1/2 -translate-y-1/2' />
                <input
                  ref={inputRef}
                  type='text'
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Type to search (e.g. Roses, Lavender, Frame Kit)...'
                  className='w-full pl-12 pr-14 py-4 rounded-2xl border border-pink-200 bg-white shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-[#D9777F] font-medium text-gray-900'
                />

                <button
                  type='submit'
                  className='absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-[#0F382C] text-white hover:bg-[#1E5041] transition-all shadow-sm cursor-pointer'
                  aria-label='Submit search'
                >
                  <ArrowRight className='w-4 h-4' />
                </button>
              </form>

              <div className='mt-6 space-y-2'>
                <span className='text-xs font-semibold text-gray-500 flex items-center gap-1'>
                  <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' /> Popular Searches
                </span>
                <div className='flex flex-wrap gap-2 pt-1'>
                  {POPULAR_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type='button'
                      onClick={() => handleTagClick(tag)}
                      className='px-3.5 py-1.5 rounded-full text-xs font-medium bg-pink-50 text-[#0F382C] hover:bg-[#0F382C] hover:text-white transition-all border border-pink-100 cursor-pointer'
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
