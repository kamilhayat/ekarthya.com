'use client';

import React, { useState, useMemo } from 'react';
import { Inbox, CheckCircle2 } from 'lucide-react';
import TablePagination from '@/components/dashboard/table/TablePagination';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  render?: (row: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface ServerPaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export interface MasterTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor?: (row: T) => string | number;
  searchQuery?: string;
  searchKeys?: (keyof T)[];
  actions?: (row: T) => React.ReactNode;
  bulkActions?: (selectedRows: T[]) => React.ReactNode;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  isLoading?: boolean;
  emptyMessage?: string;
  selectable?: boolean;
  onSelectionChange?: (selectedRows: T[]) => void;
  serverPagination?: ServerPaginationProps;
}

export default function MasterTable<T extends Record<string, any>>({
  data = [],
  columns,
  keyExtractor = (row: T) => row._id || row.id,
  searchQuery = '',
  searchKeys,
  actions,
  bulkActions,
  pageSizeOptions = [5, 10, 25, 50],
  defaultPageSize = 10,
  isLoading = false,
  emptyMessage = 'No records found',
  selectable = false,
  onSelectionChange,
  serverPagination,
}: MasterTableProps<T>) {
  const [clientPage, setClientPage] = useState(1);
  const [clientPageSize, setClientPageSize] = useState(defaultPageSize);
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(
    new Set(),
  );

  // 1. Client-Side Search Filtering (used only if serverPagination is NOT provided)
  const filteredData = useMemo(() => {
    if (serverPagination) return data;
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase().trim();

    return data.filter((row) => {
      if (searchKeys && searchKeys.length > 0) {
        return searchKeys.some((key) => {
          const val = row[key];
          return val !== null && val !== undefined && String(val).toLowerCase().includes(query);
        });
      }

      return Object.values(row).some((val) => {
        if (val === null || val === undefined) return false;
        if (typeof val === 'object') return false;
        return String(val).toLowerCase().includes(query);
      });
    });
  }, [data, searchQuery, searchKeys, serverPagination]);

  // 2. Data Slicing (Skip if serverPagination is provided)
  const totalPages = serverPagination
    ? serverPagination.totalPages
    : Math.ceil(filteredData.length / clientPageSize) || 1;

  const displayData = useMemo(() => {
    if (serverPagination) return data;
    const start = (clientPage - 1) * clientPageSize;
    return filteredData.slice(start, start + clientPageSize);
  }, [data, filteredData, clientPage, clientPageSize, serverPagination]);

  const selectedRowsList = useMemo(() => {
    return data.filter((item) => selectedIds.has(keyExtractor(item)));
  }, [data, selectedIds, keyExtractor]);

  const toggleSelectAll = () => {
    if (selectedIds.size === displayData.length) {
      setSelectedIds(new Set());
      onSelectionChange?.([]);
    } else {
      const newSet = new Set(displayData.map(keyExtractor));
      setSelectedIds(newSet);
      onSelectionChange?.(displayData);
    }
  };

  const toggleSelectRow = (row: T) => {
    const key = keyExtractor(row);
    const newSet = new Set(selectedIds);
    if (newSet.has(key)) {
      newSet.delete(key);
    } else {
      newSet.add(key);
    }
    setSelectedIds(newSet);
    const selectedRows = data.filter((item) => newSet.has(keyExtractor(item)));
    onSelectionChange?.(selectedRows);
  };

  return (
    <div className='bg-white rounded-2xl border border-gray-200/80 shadow-xs flex flex-col space-y-4 p-4 sm:p-5 relative z-10 overflow-hidden'>
      {/* Selected Items Floating Bulk Action Bar */}
      {selectable && selectedIds.size > 0 && (
        <div className='flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0F382C] text-white text-xs font-bold shadow-lg animate-in fade-in duration-200'>
          <div className='flex items-center gap-2 text-[#D4AF37]'>
            <CheckCircle2 className='w-4 h-4 text-[#D4AF37]' />
            <span>
              {selectedIds.size} {selectedIds.size === 1 ? 'item' : 'items'} selected
            </span>
          </div>

          <div className='flex items-center gap-2'>
            {bulkActions ? (
              bulkActions(selectedRowsList)
            ) : (
              <button
                type='button'
                onClick={() => {
                  setSelectedIds(new Set());
                  onSelectionChange?.([]);
                }}
                className='px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-xs font-semibold cursor-pointer'
              >
                Clear Selection
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Table Content */}
      <div className='overflow-x-auto custom-scrollbar -mx-4 sm:-mx-5 -mt-4 sm:-mt-5'>
        <table className='w-full text-left border-collapse'>
          <thead>
            <tr className='bg-gray-100/80 border-b border-gray-200/80 text-[11px] font-extrabold uppercase tracking-wider text-[#0F382C]'>
              {selectable && (
                <th className='p-4 w-12 text-center pl-6'>
                  <input
                    type='checkbox'
                    checked={
                      displayData.length > 0 &&
                      selectedIds.size === displayData.length
                    }
                    onChange={toggleSelectAll}
                    className='rounded border-gray-300 text-[#0F382C] focus:ring-[#D9777F] cursor-pointer'
                  />
                </th>
              )}

              {columns.map((col, idx) => (
                <th
                  key={idx}
                  style={{ width: col.width }}
                  className={`p-4 whitespace-nowrap ${
                    idx === 0 && !selectable ? 'pl-6' : ''
                  } ${
                    idx === columns.length - 1 && !actions ? 'pr-6' : ''
                  } ${
                    col.align === 'center'
                      ? 'text-center'
                      : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-flex items-center ${
                      col.align === 'center'
                        ? 'justify-center'
                        : col.align === 'right'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <span>{col.header}</span>
                  </div>
                </th>
              ))}

              {actions && (
                <th className='p-4 pr-6 text-right whitespace-nowrap'>
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className='divide-y divide-gray-100 text-xs text-gray-700 font-medium'>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className='animate-pulse'>
                  {selectable && (
                    <td className='p-4 text-center pl-6'>
                      <div className='w-4 h-4 bg-gray-200 rounded mx-auto' />
                    </td>
                  )}
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className={`p-4 ${cIdx === 0 && !selectable ? 'pl-6' : ''}`}>
                      <div className='h-4 bg-gray-200 rounded w-3/4' />
                    </td>
                  ))}
                  {actions && (
                    <td className='p-4 pr-6 text-right'>
                      <div className='h-4 bg-gray-200 rounded w-16 ml-auto' />
                    </td>
                  )}
                </tr>
              ))
            ) : displayData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions ? 1 : 0)}
                  className='p-12 text-center text-gray-400 space-y-2'
                >
                  <Inbox className='w-8 h-8 text-gray-300 mx-auto' />
                  <p className='text-xs font-semibold text-gray-500'>{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              displayData.map((row, rIdx) => {
                const rowKey = keyExtractor(row);
                const isSelected = selectedIds.has(rowKey);

                return (
                  <tr
                    key={rowKey}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-pink-50/50'
                        : 'hover:bg-gray-50/60 bg-white'
                    }`}
                  >
                    {selectable && (
                      <td className='p-4 text-center pl-6'>
                        <input
                          type='checkbox'
                          checked={isSelected}
                          onChange={() => toggleSelectRow(row)}
                          className='rounded border-gray-300 text-[#0F382C] focus:ring-[#D9777F] cursor-pointer'
                        />
                      </td>
                    )}

                    {columns.map((col, cIdx) => (
                      <td
                        key={cIdx}
                        style={col.width ? { maxWidth: col.width, width: col.width } : undefined}
                        className={`p-4 align-middle ${
                          col.width ? 'overflow-hidden' : ''
                        } ${
                          cIdx === 0 && !selectable ? 'pl-6' : ''
                        } ${
                          cIdx === columns.length - 1 && !actions ? 'pr-6' : ''
                        } ${
                          col.align === 'center'
                            ? 'text-center'
                            : col.align === 'right'
                            ? 'text-right'
                            : 'text-left'
                        }`}
                      >
                        {col.render
                          ? col.render(row, rIdx)
                          : col.accessorKey
                          ? String(row[col.accessorKey] ?? '')
                          : null}
                      </td>
                    ))}

                    {actions && (
                      <td className='p-4 pr-6 align-middle text-right shrink-0 whitespace-nowrap'>
                        <div className='flex items-center justify-end gap-1.5 whitespace-nowrap'>
                          {actions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Bottom Footer Pagination */}
      <TablePagination
        currentPage={serverPagination ? serverPagination.currentPage : clientPage}
        totalPages={serverPagination ? serverPagination.totalPages : totalPages}
        pageSize={serverPagination ? serverPagination.pageSize : clientPageSize}
        totalRecords={
          serverPagination ? serverPagination.totalRecords : filteredData.length
        }
        pageSizeOptions={pageSizeOptions}
        onPageChange={(p) => {
          if (serverPagination) {
            serverPagination.onPageChange(p);
          } else {
            setClientPage(p);
          }
        }}
        onPageSizeChange={(s) => {
          if (serverPagination) {
            serverPagination.onPageSizeChange(s);
          } else {
            setClientPageSize(s);
            setClientPage(1);
          }
        }}
      />
    </div>
  );
}
