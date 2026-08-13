'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  XCircle,
  FolderTree,
  Tag,
  AlertCircle,
  Sparkles,
  Flame,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import DeleteModal from '@/components/misc/DeleteModal';
import {
  useProducts,
  useUpdateProduct,
  useDeleteProduct,
  ProductRecord,
} from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useTableParams } from '@/hooks/useTableParams';

export default function AdminProductsClient() {
  const {
    searchQuery,
    dateFilter,
    page,
    limit,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock'>('all');

  // Server-side categories for filter dropdown
  const { data: categoryData } = useCategories();
  const categoriesList = categoryData?.data || [];

  const categoryOptions = [
    { label: 'All Categories', value: 'all' },
    ...categoriesList.map((cat) => ({
      label: cat.name,
      value: cat._id,
    })),
  ];

  // Server-side filtered & paginated products
  const { data, isLoading } = useProducts({
    search: searchQuery,
    dateRange: dateFilter,
    category: categoryFilter,
    stockStatus: stockFilter,
    page,
    limit,
  });

  const products = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  // React Query Mutations
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();

  // Delete Modal State
  const [deletingProduct, setDeletingProduct] = useState<ProductRecord | null>(null);

  const handleDeleteConfirm = () => {
    if (!deletingProduct) return;
    deleteProductMutation.mutate(deletingProduct._id, {
      onSuccess: () => setDeletingProduct(null),
    });
  };

  const toggleProductStatus = (prod: ProductRecord) => {
    updateProductMutation.mutate({
      id: prod._id,
      data: { isActive: !prod.isActive },
    });
  };

  const columns: Column<ProductRecord>[] = [
    {
      header: 'Product Details',
      accessorKey: 'title',
      width: '260px',
      render: (row) => {
        const categoryName = typeof row.category === 'object' ? row.category?.name : 'Uncategorized';
        const thumbnail = row.images && row.images.length > 0 ? row.images[0] : null;

        return (
          <div className='flex items-start gap-3 max-w-[260px]'>
            <div className='w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs overflow-hidden'>
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={row.title}
                  className='w-full h-full object-cover rounded-xl'
                />
              ) : (
                <Package className='w-5 h-5 text-secondary-400' />
              )}
            </div>
            <div className='min-w-0 flex-1'>
              <p className='font-bold text-primary-700 text-sm line-clamp-2 leading-snug'>
                {row.title}
              </p>
              <div className='flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-gray-500 mt-1'>
                <span className='font-mono text-gray-400 truncate max-w-[110px]'>
                  SKU: {row.sku}
                </span>
                <span className='text-gray-300'>•</span>
                <span className='px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-semibold truncate max-w-[90px]'>
                  {categoryName}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Showcase Badges',
      accessorKey: 'isFeatured',
      align: 'center',
      render: (row) => (
        <div className='flex flex-col items-center justify-center gap-1 min-w-28'>
          {row.isFeatured && (
            <span className='px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold flex items-center gap-1 shadow-2xs'>
              <Sparkles className='w-3 h-3 text-amber-600' />
              Featured
            </span>
          )}
          {row.isBestSeller && (
            <span className='px-2 py-0.5 rounded-full bg-primary-600 text-white text-xs font-semibold flex items-center gap-1 shadow-2xs'>
              <Flame className='w-3 h-3 text-secondary-300' />
              Bestseller
            </span>
          )}
          {!row.isFeatured && !row.isBestSeller && (
            <span className='text-gray-400 text-sm italic'>Standard</span>
          )}
        </div>
      ),
    },
    {
      header: 'Price',
      accessorKey: 'price',
      render: (row) => {
        const hasMrp = row.mrpPrice && row.mrpPrice > row.price;
        const discountPct = hasMrp
          ? Math.round(((row.mrpPrice! - row.price) / row.mrpPrice!) * 100)
          : 0;

        return (
          <div className='space-y-0.5'>
            <div className='flex items-center gap-1.5 font-medium text-primary-700 text-sm'>
              <span>₹{row.price}</span>
              {hasMrp && (
                <span className='text-xs text-gray-400 line-through font-normal'>
                  ₹{row.mrpPrice}
                </span>
              )}
            </div>
            {discountPct > 0 && (
              <span className='px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold'>
                {discountPct}% OFF
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Stock Status',
      accessorKey: 'stock',
      align: 'center',
      render: (row) => {
        const inStock = row.stock > 0;
        return (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-semibold ${inStock
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}
          >
            {inStock ? (
              <>
                <CheckCircle2 className='w-3 h-3 text-emerald-600' />
                <span>{row.stock} in stock</span>
              </>
            ) : (
              <>
                <AlertCircle className='w-3 h-3 text-rose-500' />
                <span>Out of Stock</span>
              </>
            )}
          </span>
        );
      },
    },
    {
      header: 'Created Date',
      accessorKey: 'createdAt',
      render: (row) => {
        const dateStr = row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
          : 'N/A';
        return (
          <span className='text-gray-500 font-medium flex items-center gap-1.5 text-sm'>
            <Calendar className='w-4 h-4 text-gray-400' />
            <span>{dateStr}</span>
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      align: 'center',
      render: (row) => (
        <button
          type='button'
          onClick={() => toggleProductStatus(row)}
          title='Click to toggle status'
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold transition-all cursor-pointer ${row.isActive
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100'
            : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
        >
          {row.isActive ? (
            <>
              <CheckCircle2 className='w-3.5 h-3.5 text-emerald-600' />
              <span>Active</span>
            </>
          ) : (
            <>
              <XCircle className='w-3.5 h-3.5 text-gray-400' />
              <span>Disabled</span>
            </>
          )}
        </button>
      ),
    },
  ];

  return (
    <div className='space-y-6'>
      <HeadingBar
        title='Products Catalog'
        description='Manage your product listings, inventory levels, pricing, category assignments, and store showcases.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search products by title or SKU...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered || categoryFilter !== 'all' || stockFilter !== 'all'}
            onReset={() => {
              resetParams();
              setCategoryFilter('all');
              setStockFilter('all');
            }}
            filters={
              <>
                <Select
                  icon={FolderTree}
                  value={categoryFilter}
                  options={categoryOptions}
                  onChange={(val) => setCategoryFilter(val)}
                />
                <Select
                  icon={Tag}
                  value={stockFilter}
                  options={[
                    { label: 'All Stock Levels', value: 'all' },
                    { label: 'In Stock Only', value: 'in_stock' },
                    { label: 'Out of Stock', value: 'out_of_stock' },
                  ]}
                  onChange={(val) => setStockFilter(val as any)}
                />
                <Select
                  icon={Calendar}
                  value={dateFilter}
                  options={[
                    { label: 'All Time', value: 'all' },
                    { label: 'Today', value: 'today' },
                    { label: 'Last 7 Days', value: '7days' },
                    { label: 'Last 30 Days', value: '30days' },
                  ]}
                  onChange={(val) => setParam('dateRange', val)}
                />
              </>
            }
            actions={
              <Link
                href='/admin/products/create'
                className='flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 text-xs font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap'
              >
                <Plus className='w-4 h-4 text-secondary-200' />
                <span>Add Product</span>
              </Link>
            }
          />
        }
      />

      <MasterTable<ProductRecord>
        data={products}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No products found in store catalog. Click "Add Product" to create your first item.'
        selectable
        serverPagination={{
          currentPage: page,
          totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (newPage) => setParam('page', newPage),
          onPageSizeChange: (newLimit) => setParam('limit', newLimit),
        }}
        actions={(row) => (
          <div className='flex items-center gap-1.5'>
            <Link
              href={`/admin/products/${row._id}/edit`}
              className='p-1.5 rounded-lg text-primary-600 bg-primary-50 hover:bg-primary-100 transition-colors cursor-pointer border border-primary-100 shadow-2xs'
              title='Edit Product'
            >
              <Edit2 className='w-3.5 h-3.5' />
            </Link>
            <button
              type='button'
              onClick={() => setDeletingProduct(row)}
              className='p-1.5 rounded-lg text-red-[#600] bg-red-50 border border-red-100 hover:bg-red-100 transition-colors cursor-pointer shadow-2xs'
              title='Delete Product'
            >
              <Trash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        )}
      />

      {/* Universal Reusable Delete Modal Component */}
      <DeleteModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteConfirm}
        title='Delete Product?'
        itemName={deletingProduct?.title}
        isLoading={deleteProductMutation.isPending}
      />
    </div>
  );
}
