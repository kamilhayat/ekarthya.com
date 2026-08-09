'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Select, { SelectOption } from '@/components/ui/select';

export interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export default function TablePagination({
  currentPage,
  totalPages,
  pageSize,
  totalRecords,
  pageSizeOptions = [5, 10, 25, 50],
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const startRecord = totalRecords > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  const selectOptions: SelectOption[] = pageSizeOptions.map((opt) => ({
    label: String(opt),
    value: String(opt),
  }));

  return (
    <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-gray-500 font-medium relative z-30'>
      <div className='flex items-center gap-2'>
        <span>Rows per page:</span>
        <Select
          value={String(pageSize)}
          options={selectOptions}
          onChange={(val) => onPageSizeChange(Number(val))}
          direction='up'
          className='min-w-20'
        />

        <span className='ml-2 text-gray-400'>
          Showing {startRecord} - {endRecord} of {totalRecords}
        </span>
      </div>

      <div className='flex items-center gap-2 self-end sm:self-auto'>
        <span className='text-gray-400 mr-2'>
          Page {currentPage} of {totalPages}
        </span>

        <button
          type='button'
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          className='p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer'
        >
          <ChevronLeft className='w-4 h-4' />
        </button>

        <button
          type='button'
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          className='p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer'
        >
          <ChevronRight className='w-4 h-4' />
        </button>
      </div>
    </div>
  );
}
