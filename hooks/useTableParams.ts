'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback } from 'react';

export function useTableParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const searchQuery = searchParams.get('search') || '';
  const dateFilter = searchParams.get('dateRange') || 'all';
  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;

  const getParam = useCallback(
    (key: string, defaultValue = 'all') => {
      return searchParams.get(key) || defaultValue;
    },
    [searchParams],
  );

  const setParam = useCallback(
    (key: string, value: string | number) => {
      const params = new URLSearchParams(searchParams.toString());
      const valStr = String(value);

      if (valStr && valStr !== 'all' && valStr !== '1' && key !== 'limit') {
        params.set(key, valStr);
      } else if (key === 'limit' && valStr !== '10') {
        params.set(key, valStr);
      } else {
        params.delete(key);
      }

      // Reset page to 1 when changing filters
      if (key !== 'page') {
        params.delete('page');
      }

      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname],
  );

  const resetParams = useCallback(() => {
    router.push(pathname);
  }, [router, pathname]);

  const isFiltered = Array.from(searchParams.keys()).some((key) => {
    const val = searchParams.get(key);
    return val !== null && val !== '' && val !== 'all' && !(key === 'page' && val === '1') && !(key === 'limit' && val === '10');
  });

  return {
    searchQuery,
    dateFilter,
    page,
    limit,
    getParam,
    setParam,
    resetParams,
    isFiltered,
  };
}
