'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

interface StorefrontPaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  search?: string;
  category?: string;
  baseUrl?: string;
}

export default function StorefrontPagination({
  currentPage,
  totalPages,
  totalCount,
  limit,
  search,
  category,
  baseUrl = '/products',
}: StorefrontPaginationProps) {
  if (totalPages <= 1) return null;

  const buildUrl = (pageNumber: number) => {
    const params = new URLSearchParams();
    if (pageNumber > 1) params.set('page', String(pageNumber));
    if (search) params.set('search', search);
    if (category) params.set('category', category);

    const queryString = params.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  };

  const startRecord = (currentPage - 1) * limit + 1;
  const endRecord = Math.min(currentPage * limit, totalCount);

  // Generate pagination pills with ellipsis logic
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className='flex flex-col sm:flex-row items-center justify-between gap-4 pt-10 sm:pt-14 pb-8 border-t border-gray-100 max-container padding-container-sm'>
      {/* Showing count indicator */}
      <p className='text-xs font-semibold text-gray-500'>
        Showing <span className='text-gray-900 font-bold'>{startRecord}</span>–
        <span className='text-gray-900 font-bold'>{endRecord}</span> of{' '}
        <span className='text-gray-900 font-bold'>{totalCount}</span> items
      </p>

      {/* Pagination Controls */}
      <div className='flex items-center gap-1.5 sm:gap-2'>
        {/* Previous Page Button */}
        {currentPage > 1 ? (
          <Link
            href={buildUrl(currentPage - 1)}
            className='inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-2xs'
          >
            <ChevronLeft className='w-4 h-4' />
            <span className='hidden sm:inline'>Prev</span>
          </Link>
        ) : (
          <span className='inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl border border-gray-100 bg-gray-50 text-xs font-bold text-gray-300 cursor-not-allowed shadow-none'>
            <ChevronLeft className='w-4 h-4' />
            <span className='hidden sm:inline'>Prev</span>
          </span>
        )}

        {/* Number Pills */}
        <div className='flex items-center gap-1'>
          {pageNumbers.map((p, idx) => {
            if (p === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-gray-400 font-bold text-xs'
                >
                  <MoreHorizontal className='w-4 h-4' />
                </span>
              );
            }

            const pageNum = Number(p);
            const isActive = pageNum === currentPage;

            return (
              <Link
                key={pageNum}
                href={buildUrl(pageNum)}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20 pointer-events-none'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 shadow-2xs'
                }`}
              >
                {pageNum}
              </Link>
            );
          })}
        </div>

        {/* Next Page Button */}
        {currentPage < totalPages ? (
          <Link
            href={buildUrl(currentPage + 1)}
            className='inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-2xs'
          >
            <span className='hidden sm:inline'>Next</span>
            <ChevronRight className='w-4 h-4' />
          </Link>
        ) : (
          <span className='inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl border border-gray-100 bg-gray-50 text-xs font-bold text-gray-300 cursor-not-allowed shadow-none'>
            <span className='hidden sm:inline'>Next</span>
            <ChevronRight className='w-4 h-4' />
          </span>
        )}
      </div>
    </div>
  );
}
