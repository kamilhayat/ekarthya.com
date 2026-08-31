'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Eye,
  Calendar,
  User,
  Banknote,
  CreditCard,
  Package,
  Truck,
  MessageSquare,
  Gift,
  Trash2,
  Plus,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import DeleteModal from '@/components/misc/DeleteModal';
import CreateManualOrderModal from '@/components/dashboard/orders/CreateManualOrderModal';
import { useAdminOrders, useDeleteOrder, OrderRecord } from '@/hooks/useOrders';
import { useTableParams } from '@/hooks/useTableParams';
import { formatCurrency } from '@/lib/utils';
import { ORDER_STATUS_TONE } from '@/constants/orders';

export default function AdminOrdersClient() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const {
    searchQuery,
    dateFilter,
    page,
    limit,
    getParam,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const statusFilter = getParam('status', 'all');
  const paymentFilter = getParam('paymentMethod', 'all');

  const { data, isLoading } = useAdminOrders({
    search: searchQuery,
    dateRange: dateFilter,
    status: statusFilter,
    paymentMethod: paymentFilter,
    page,
    limit,
  });

  const orders = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  const deleteOrderMutation = useDeleteOrder();
  const [orderToDelete, setOrderToDelete] = useState<OrderRecord | null>(null);

  const handleDeleteConfirm = () => {
    if (!orderToDelete) return;
    deleteOrderMutation.mutate(orderToDelete.id, {
      onSuccess: () => setOrderToDelete(null),
    });
  };

  const columns: Column<OrderRecord>[] = [
    {
      header: 'Order',
      accessorKey: 'orderNumber',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-44'>
          <div className='w-9 h-9 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0 shadow-2xs'>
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
      header: 'Customer',
      accessorKey: 'customer',
      render: (row) => (
        <div className='min-w-40'>
          <p className='font-semibold text-gray-900 text-sm flex items-center gap-1.5'>
            <User className='w-4 h-4 text-gray-400' />
            {row.customer?.name || row.shippingAddress.name}
          </p>
          <p className='text-xs text-gray-500 truncate'>
            {row.customer?.email || row.shippingAddress.phone}
          </p>
        </div>
      ),
    },
    {
      header: 'Items',
      accessorKey: 'items',
      render: (row) => {
        const count = row.items.reduce((sum, item) => sum + item.quantity, 0);
        return (
          <div className='space-y-1'>
            <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-sm font-semibold'>
              <Package className='w-4 h-4 text-gray-400' />
              {count} {count === 1 ? 'item' : 'items'}
            </span>
            <div className='flex items-center gap-1 flex-wrap'>
              {row.giftWrap && (
                <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-50 text-primary-600 border border-primary-100 text-[10px] font-bold'>
                  <Package className='w-3 h-3' /> Gift Wrap
                </span>
              )}
              {row.customNote && (
                <span
                  title={row.customNote}
                  className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold cursor-help'
                >
                  <MessageSquare className='w-3 h-3' /> Note
                </span>
              )}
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
              <Banknote className='w-4 h-4 text-emerald-600' />
            ) : (
              <CreditCard className='w-4 h-4 text-blue-600' />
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
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${ORDER_STATUS_TONE[row.status] || 'bg-gray-100 text-gray-700 border-gray-200'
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
      header: 'Delivery Date',
      accessorKey: 'deliveryDate',
      render: (row) =>
        row.deliveryDate ? (
          <span className='text-sm text-gray-600 font-medium flex items-center gap-1.5'>
            <Calendar className='w-4 h-4 text-gray-400' />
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
        title='Orders Management'
        description='View customer orders, track fulfillment progress, and update delivery status.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by order #, customer, phone...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered || statusFilter !== 'all' || paymentFilter !== 'all'}
            onReset={() => {
              resetParams();
              setParam('status', 'all');
              setParam('paymentMethod', 'all');
            }}
            filters={
              <>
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
                <Select
                  icon={Banknote}
                  value={paymentFilter}
                  options={[
                    { label: 'All Payments', value: 'all' },
                    { label: 'Cash on Delivery', value: 'cod' },
                    { label: 'Online', value: 'online' },
                  ]}
                  onChange={(val) => setParam('paymentMethod', val)}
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
                <button
                  type='button'
                  onClick={() => setIsCreateModalOpen(true)}
                  className='h-10 px-3.5 rounded-xl bg-linear-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0'
                >
                  <Plus className='w-4 h-4' />
                  <span>+ Manual / Insta Order</span>
                </button>
              </>
            }
          />
        }
      />

      <CreateManualOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <MasterTable<OrderRecord>
        data={orders}
        columns={columns}
        keyExtractor={(row) => row.id}
        isLoading={isLoading}
        emptyMessage='No orders found yet. Orders will appear here once customers place them.'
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
              href={`/admin/orders/${row.id}`}
              className='p-1.5 rounded-lg text-primary-700 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-200/60 shadow-2xs inline-flex'
              title='View Order Details'
            >
              <Eye className='w-3.5 h-3.5' />
            </Link>

            <button
              type='button'
              onClick={() => setOrderToDelete(row)}
              className='p-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors cursor-pointer shadow-2xs inline-flex'
              title='Delete Order'
            >
              <Trash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        )}
      />

      <DeleteModal
        isOpen={!!orderToDelete}
        onClose={() => setOrderToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title='Delete Order Record'
        description='Are you sure you want to delete this order? This action cannot be undone.'
        itemName={orderToDelete ? `Order #${orderToDelete.orderNumber}` : undefined}
        isLoading={deleteOrderMutation.isPending}
      />
    </div>
  );
}
