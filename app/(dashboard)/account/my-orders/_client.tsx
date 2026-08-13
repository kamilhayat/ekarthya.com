'use client';

import Link from 'next/link';
import {
  ShoppingBag,
  Eye,
  Calendar,
  Banknote,
  CreditCard,
  Package,
  Truck,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import { useUserOrders, OrderRecord } from '@/hooks/useOrders';
import { useTableParams } from '@/hooks/useTableParams';
import { formatCurrency } from '@/lib/utils';
import { ORDER_STATUS_TONE } from '@/constants/orders';

export default function MyOrdersClient() {
  const {
    searchQuery,
    page,
    limit,
    getParam,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const statusFilter = getParam('status', 'all');
  const { data: ordersList = [], isLoading } = useUserOrders();

  const filtered = ordersList.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.items.some((item) => item.name.toLowerCase().includes(q))
    );
  });

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const paginatedData = filtered.slice((page - 1) * limit, page * limit);

  const columns: Column<OrderRecord>[] = [
    {
      header: 'Order',
      accessorKey: 'orderNumber',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-44'>
          <div className='w-9 h-9 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0'>
            <ShoppingBag className='w-4 h-4 text-primary-600' />
          </div>
          <div className='min-w-0 space-y-0.5'>
            <p className='font-bold text-primary-700 font-mono tracking-wider text-sm uppercase'>
              #{row.orderNumber}
            </p>
            <p className='text-xs text-gray-500 font-medium'>
              {new Date(row.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Items',
      accessorKey: 'items',
      render: (row) => {
        const firstItem = row.items[0];
        const uniqueCount = row.items.length;
        const totalQty = row.items.reduce((sum, item) => sum + item.quantity, 0);
        const preview = row.items.slice(0, 3);
        const extra = uniqueCount - preview.length;

        return (
          <div className='flex items-center gap-3 min-w-48 max-w-60 py-1'>
            <div className='flex items-center shrink-0'>
              {preview.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className={`relative ${index > 0 ? '-ml-2.5' : ''}`}
                  style={{ zIndex: preview.length - index }}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className='w-9 h-9 rounded-lg object-cover border-2 border-white shadow-sm'
                    />
                  ) : (
                    <div className='w-9 h-9 rounded-lg bg-primary-50 border-2 border-white shadow-sm flex items-center justify-center'>
                      <Package className='w-4 h-4 text-primary-400' />
                    </div>
                  )}
                </div>
              ))}
              {extra > 0 && (
                <div
                  className='-ml-2.5 relative z-0 w-9 h-9 rounded-lg bg-gray-100 border-2 border-white shadow-sm flex items-center justify-center'
                  title={`${extra} more product${extra !== 1 ? 's' : ''}`}
                >
                  <span className='text-[10px] font-bold text-gray-600'>+{extra}</span>
                </div>
              )}
            </div>

            <div className='min-w-0'>
              <p className='text-sm font-semibold text-gray-900 truncate leading-tight'>
                {firstItem.name}
              </p>
              <p className='text-xs text-gray-500 font-medium mt-0.5'>
                {uniqueCount === 1
                  ? `Qty ${firstItem.quantity}`
                  : `${uniqueCount} products · ${totalQty} items`}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Total',
      accessorKey: 'totalAmount',
      render: (row) => (
        <span className='font-medium text-primary-700 text-sm'>
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      header: 'Payment',
      accessorKey: 'paymentMethod',
      render: (row) => (
        <div className='space-y-1'>
          <span className='inline-flex items-center gap-1 text-sm font-semibold text-gray-800'>
            {row.paymentMethod === 'cod' ? (
              <Banknote className='w-3.5 h-3.5 text-emerald-600' />
            ) : (
              <CreditCard className='w-3.5 h-3.5 text-blue-600' />
            )}
            {row.paymentMethod === 'cod' ? 'COD' : 'Online'}
          </span>
          <p className='text-xs text-gray-500 capitalize'>{row.paymentStatus}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            ORDER_STATUS_TONE[row.status] || 'bg-gray-100 text-gray-700 border-gray-200'
          }`}
        >
          {row.status === 'Out for Delivery' && (
            <Truck className='w-3 h-3 shrink-0' />
          )}
          {row.status}
        </span>
      ),
    },
    {
      header: 'Delivery',
      accessorKey: 'deliveryDate',
      render: (row) =>
        row.deliveryDate ? (
          <span className='text-sm text-gray-600 font-medium flex items-center gap-1.5'>
            <Calendar className='w-3.5 h-3.5 text-gray-400' />
            {row.deliveryDate}
          </span>
        ) : (
          <span className='text-sm text-gray-400 italic'>Not set</span>
        ),
    },
  ];

  return (
    <div className='space-y-6'>
      <HeadingBar
        title='My Orders'
        description='Track your order history, delivery status, and payment details.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by order # or product name...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered || statusFilter !== 'all'}
            onReset={() => {
              resetParams();
              setParam('status', 'all');
            }}
            filters={
              <Select
                icon={Truck}
                value={statusFilter}
                options={[
                  { label: 'All Statuses', value: 'all' },
                  { label: 'Order Placed', value: 'Order Placed' },
                  { label: 'Arranging', value: 'Arranging' },
                  { label: 'Quality Inspected', value: 'Quality Inspected' },
                  { label: 'Out for Delivery', value: 'Out for Delivery' },
                  { label: 'Delivered', value: 'Delivered' },
                  { label: 'Cancelled', value: 'Cancelled' },
                ]}
                onChange={(val) => setParam('status', val)}
              />
            }
            actions={
              <Link
                href='/products'
                className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 text-xs font-bold transition-all shadow-xs whitespace-nowrap'
              >
                <Sparkles className='w-4 h-4 text-secondary-300' />
                Shop More
              </Link>
            }
          />
        }
      />

      {!isLoading && ordersList.length === 0 ? (
        <div className='relative overflow-hidden rounded-[2rem] border border-pink-100/80 bg-linear-to-br from-[#FFF8F9] via-white to-[#F4FAF7] shadow-sm'>
          <div className='relative px-6 py-14 sm:px-10 sm:py-16 text-center max-w-lg mx-auto space-y-5'>
            <div className='w-20 h-20 rounded-[1.75rem] bg-primary-50 border border-primary-100 flex items-center justify-center mx-auto shadow-lg'>
              <ShoppingBag className='w-10 h-10 text-primary-500' />
            </div>
            <div className='space-y-2'>
              <h2 className='font-serif text-2xl font-bold text-primary-700'>
                No orders yet
              </h2>
              <p className='text-sm text-gray-600 leading-relaxed'>
                When you place an order, it will show up here with live tracking and delivery updates.
              </p>
            </div>
            <Link
              href='/products'
              className='inline-flex items-center gap-2 rounded-2xl bg-primary-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-500/25 hover:bg-primary-600 transition-all'
            >
              Start Shopping
              <ArrowRight className='w-4 h-4 text-secondary-300' />
            </Link>
          </div>
        </div>
      ) : (
        <MasterTable<OrderRecord>
          data={paginatedData}
          columns={columns}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage='No orders match your search or filters.'
          serverPagination={{
            currentPage: page,
            totalPages,
            totalRecords: totalCount,
            pageSize: limit,
            onPageChange: (newPage) => setParam('page', newPage),
            onPageSizeChange: (newLimit) => setParam('limit', newLimit),
          }}
          actions={(row) => (
            <Link
              href={`/account/my-orders/${row.id}`}
              className='p-1.5 rounded-lg text-primary-700 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-200/60 shadow-2xs inline-flex'
              title='View Order Details'
            >
              <Eye className='w-3.5 h-3.5' />
            </Link>
          )}
        />
      )}
    </div>
  );
}
