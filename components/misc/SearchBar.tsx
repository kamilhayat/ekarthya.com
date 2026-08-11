'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, Sparkles, ArrowRight, Flower2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useCategories } from '@/hooks/useCategories';

interface SearchBarProps {
  onSearch?: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const { data: categoryData } = useCategories({ limit: 5 });
  const dbCategories = categoryData?.data?.map((cat) => cat.name) || [
    'Bouquets',
    'Preserved Flora',
    'DIY Craft Kits',
    'Botanical Domes',
  ];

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
      <div>
        <div
          onClick={() => setIsOpen(true)}
          className='hidden sm:flex relative items-center w-36 sm:w-48 lg:w-56 cursor-pointer group'
        >
          <Search className='w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 group-hover:text-primary-500 transition-colors' />
          <div className='w-full pl-9 pr-3 py-2 rounded-full bg-primary-50/80 border border-primary-100 text-xs sm:text-sm text-gray-500 font-medium shadow-2xs group-hover:border-primary-300 group-hover:bg-white transition-all truncate select-none'>
            Search collection...
          </div>
        </div>
        <button
          type='button'
          onClick={() => setIsOpen(true)}
          className='sm:hidden p-2.5 rounded-2xl bg-primary-50 hover:bg-primary-100 text-primary-500 border border-primary-100 transition-all cursor-pointer flex items-center justify-center shadow-2xs'
          title='Search'
        >
          <Search className='w-4.5 h-4.5' />
        </button>
      </div>
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div className='fixed inset-0 z-999 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto'>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsOpen(false)}
                  className='fixed inset-0 bg-black/70 backdrop-blur-xs'
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className='relative w-full max-w-xl bg-white rounded-3xl p-6 sm:p-7 shadow-2xl z-10 border border-gray-100 my-auto'
                >
                  <div className='flex items-center justify-between pb-4 border-b border-primary-100'>
                    <div className='flex items-center gap-2'>
                      <div className='p-2 rounded-xl bg-primary-50 text-primary-500 border border-primary-100'>
                        <Flower2 className='w-5 h-5' />
                      </div>
                      <div>
                        <h3 className='font-serif text-lg font-bold text-primary-600'>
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
                    <Search className='w-5 h-5 text-primary-400 absolute left-4 top-1/2 -translate-y-1/2' />
                    <input
                      ref={inputRef}
                      type='text'
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder='Type to search (e.g. Roses, Lavender, Frame Kit)...'
                      className='w-full pl-12 pr-14 py-4 rounded-2xl border border-primary-100 bg-white shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-primary-300 font-medium text-gray-900'
                    />

                    <button
                      type='submit'
                      className='absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-all shadow-sm cursor-pointer'
                      aria-label='Submit search'
                    >
                      <ArrowRight className='w-4 h-4' />
                    </button>
                  </form>

                  <div className='mt-6 space-y-2'>
                    <span className='text-xs font-semibold text-gray-500 flex items-center gap-1'>
                      <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Popular Categories
                    </span>
                    <div className='flex flex-wrap gap-2 pt-1'>
                      {dbCategories.map((catName) => (
                        <button
                          key={catName}
                          type='button'
                          onClick={() => handleTagClick(catName)}
                          className='px-3.5 py-1.5 rounded-full text-xs font-medium bg-primary-50 text-primary-600 hover:bg-primary-500 hover:text-white transition-all border border-primary-100 cursor-pointer'
                        >
                          {catName}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
