'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Trash2,
  ExternalLink,
  Sparkles,
  Check,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import DeleteModal from '@/components/misc/DeleteModal';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import { useTableParams } from '@/hooks/useTableParams';
import { ProductRecord } from '@/hooks/useProducts';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { Product } from '@/types';

export default function WishlistClient() {
  const {
    searchQuery,
    page,
    limit,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const { data: productsList = [], isLoading } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const addToCart = useCartStore((state) => state.addToCart);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({});

  // Client-side search filtering
  const products = (productsList as unknown as ProductRecord[]) || [];
  const filtered = products.filter((item: ProductRecord) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title?.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const paginatedData = filtered.slice((page - 1) * limit, page * limit);

  const handleAddToCart = (e: React.MouseEvent, rec: ProductRecord) => {
    e.preventDefault();
    e.stopPropagation();

    const catName =
      typeof rec.category === 'object' ? rec.category?.name : 'Botanical';
    const images =
      rec.images && rec.images.length > 0
        ? rec.images
        : ['https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80'];

    const hasDiscount = rec.mrpPrice && rec.mrpPrice > rec.price;

    const uiProduct: Product = {
      id: rec._id,
      name: rec.title,
      category: catName,
      price: rec.price,
      originalPrice: hasDiscount ? rec.mrpPrice : undefined,
      rating: rec.avgRating ?? 0,
      reviewsCount: rec.reviewsCount ?? 0,
      isBestseller: rec.isBestSeller || rec.isFeatured,
      image: images[0],
      description: rec.description || 'Handcrafted luxury floral arrangement.',
      ribbonOptions: ['Crimson Red', 'Blush Pink', 'Gold Satin', 'Pure White'],
      includesCard: true,
      stock: rec.stock,
    };

    addToCart(uiProduct, 'Blush Pink', '');
    setAddedMap((prev) => ({ ...prev, [rec._id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [rec._id]: false }));
    }, 2000);
  };

  const columns: Column<ProductRecord>[] = [
    {
      header: 'Product',
      render: (row) => {
        const image =
          row.images && row.images.length > 0
            ? row.images[0]
            : 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

        const catName =
          typeof row.category === 'object' ? row.category?.name : 'Botanical';

        return (
          <div className='flex items-center gap-3 py-1'>
            <div className='w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200'>
              <img
                src={image}
                alt={row.title}
                className='w-full h-full object-cover'
              />
            </div>
            <div className='min-w-0'>
              <div className='flex items-center gap-2'>
                <p className='font-bold text-gray-900 text-sm truncate max-w-50 sm:max-w-xs'>
                  {row.title}
                </p>
                {row.isFeatured && (
                  <span className='px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold flex items-center gap-0.5 shrink-0'>
                    <Sparkles className='w-3 h-3 text-secondary-300' /> Featured
                  </span>
                )}
              </div>
              <span className='text-xs text-gray-400 font-medium block truncate'>
                {catName}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Price',
      render: (row) => {
        const hasDiscount = row.mrpPrice && row.mrpPrice > row.price;
        return (
          <div className='space-y-0.5'>
            <p className='font-bold text-gray-900 text-xs sm:text-sm'>
              {formatCurrency(row.price)}
            </p>
            {hasDiscount && (
              <p className='text-xs text-gray-400 line-through'>
                {formatCurrency(row.mrpPrice!)}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: 'Stock Status',
      render: (row) => (
        <div>
          {row.stock > 0 ? (
            <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold'>
              <span className='w-1.5 h-1.5 rounded-full bg-emerald-500' />
              In Stock ({row.stock})
            </span>
          ) : (
            <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold'>
              <span className='w-1.5 h-1.5 rounded-full bg-rose-500' />
              Out of Stock
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const isAdded = !!addedMap[row._id];
        return (
          <div className='flex items-center justify-end gap-2'>
            <button
              onClick={(e) => handleAddToCart(e, row)}
              disabled={row.stock <= 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${isAdded
                  ? 'bg-emerald-500 text-white'
                  : 'bg-primary-600 text-white hover:bg-primary-600'
                }`}
            >
              {isAdded ? (
                <>
                  <Check className='w-3.5 h-3.5' /> Added
                </>
              ) : (
                <>
                  <ShoppingBag className='w-3.5 h-3.5' /> Add to Bag
                </>
              )}
            </button>

            <Link
              href={`/products/${row.slug}`}
              className='p-2 rounded-xl text-gray-500 hover:text-primary-700 hover:bg-gray-100 transition-colors'
              title='View Product'
            >
              <ExternalLink className='w-4 h-4' />
            </Link>

            <button
              type='button'
              onClick={() => setDeleteTargetId(row._id)}
              className='p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
              title='Remove from Wishlist'
            >
              <Trash2 className='w-4 h-4' />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className='space-y-6'>
      <HeadingBar
        title='My Wishlist'
        description='View and manage your saved favorite products and DIY craft kits'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search saved items...'
            onSearchChange={(q) => setParam('q', q)}
            showReset={isFiltered}
            onReset={resetParams}
          />
        }
      />

      <MasterTable
        columns={columns}
        data={paginatedData}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No saved items in your wishlist.'
        serverPagination={{
          currentPage: page,
          totalPages: totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (p) => setParam('page', p.toString()),
          onPageSizeChange: (l) => setParam('limit', l.toString()),
        }}
      />

      {/* Delete/Remove Confirmation Modal */}
      {deleteTargetId && (
        <DeleteModal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          onConfirm={() => {
            if (deleteTargetId) {
              toggleWishlistMutation.mutate(deleteTargetId);
              setDeleteTargetId(null);
            }
          }}
          title='Remove from Wishlist?'
          description='Are you sure you want to remove this saved item from your wishlist?'
        />
      )}
    </div>
  );
}
