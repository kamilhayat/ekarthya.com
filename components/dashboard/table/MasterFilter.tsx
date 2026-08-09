'use client';

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';

export interface MasterFilterProps {
  searchable?: boolean;
  searchQuery?: string;
  searchPlaceholder?: string;
  onSearchChange?: (query: string) => void;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  showReset?: boolean;
  onReset?: () => void;
}

export default function MasterFilter({
  searchable = true,
  searchQuery = '',
  searchPlaceholder = 'Search records...',
  onSearchChange,
  filters,
  actions,
  showReset = false,
  onReset,
}: MasterFilterProps) {
  return (
    <div className='flex items-center gap-2.5 flex-wrap lg:flex-nowrap shrink-0 self-start lg:self-auto'>
      {/* Live Search Input */}
      {searchable && (
        <div className='relative w-full sm:w-56'>
          <Search className='w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2' />
          <input
            type='text'
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            className='w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#D9777F] transition-all text-gray-900 font-medium'
          />
        </div>
      )}

      {/* Custom Page Filters */}
      {filters}

      {/* Reset Filters Button */}
      {showReset && onReset && (
        <button
          type='button'
          onClick={onReset}
          className='flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-600 transition-all cursor-pointer shadow-2xs'
          title='Reset all filters'
        >
          <RotateCcw className='w-3.5 h-3.5 text-gray-500' />
          <span>Reset</span>
        </button>
      )}

      {/* Extra Action Buttons */}
      {actions}
    </div>
  );
}
