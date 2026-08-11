'use client';

import { useState } from 'react';
import {
  Ticket,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  XCircle,
  Tag,
  Hash,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import DeleteModal from '@/components/misc/DeleteModal';
import {
  useCoupons,
  useUpdateCoupon,
  useDeleteCoupon,
  CouponRecord,
} from '@/hooks/useCoupons';
import { useTableParams } from '@/hooks/useTableParams';
import CouponFormModal from './CouponFormModal';

export default function AdminCouponsClient() {
  const {
    searchQuery,
    dateFilter,
    page,
    limit,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const [discountTypeFilter, setDiscountTypeFilter] = useState('all');

  // Server-side filtered & paginated coupons
  const { data, isLoading } = useCoupons({
    search: searchQuery,
    dateRange: dateFilter,
    discountType: discountTypeFilter,
    page,
    limit,
  });

  const coupons = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  // React Query Mutations
  const updateCouponMutation = useUpdateCoupon();
  const deleteCouponMutation = useDeleteCoupon();

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponRecord | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState<CouponRecord | null>(null);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const openEditModal = (coupon: CouponRecord) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingCoupon) return;
    deleteCouponMutation.mutate(deletingCoupon._id, {
      onSuccess: () => setDeletingCoupon(null),
    });
  };

  const toggleCouponStatus = (coupon: CouponRecord) => {
    updateCouponMutation.mutate({
      id: coupon._id,
      data: { isActive: !coupon.isActive },
    });
  };

  const columns: Column<CouponRecord>[] = [
    {
      header: 'Coupon Code',
      accessorKey: 'code',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-44'>
          <div className='w-9 h-9 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
            <Ticket className='w-4 h-4 text-secondary-400' />
          </div>
          <div className='min-w-0 space-y-0.5'>
            <p className='font-bold text-primary-700 font-mono tracking-wider text-xs uppercase'>
              {row.code}
            </p>
            <span className='px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 text-[10px] font-semibold uppercase'>
              {row.discountType}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Discount Value',
      accessorKey: 'discountValue',
      render: (row) => (
        <span className='font-extrabold text-primary-700 text-xs'>
          {row.discountType === 'percentage'
            ? `${row.discountValue}% OFF`
            : `₹${row.discountValue} OFF`}
        </span>
      ),
    },
    {
      header: 'Min Order Amount',
      accessorKey: 'minOrderAmount',
      render: (row) => (
        <span className='text-gray-600 text-xs font-semibold'>
          {row.minOrderAmount ? `₹${row.minOrderAmount}` : 'No Minimum'}
        </span>
      ),
    },
    {
      header: 'Usage Count',
      accessorKey: 'usedCount',
      align: 'center',
      render: (row) => (
        <span className='px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-bold font-mono inline-flex items-center gap-1'>
          <Hash className='w-3 h-3 text-gray-400' />
          <span>
            {row.usedCount || 0}
            {row.usageLimit ? ` / ${row.usageLimit}` : ' uses'}
          </span>
        </span>
      ),
    },
    {
      header: 'Expiry Date',
      accessorKey: 'expiryDate',
      render: (row) => {
        if (!row.expiryDate) {
          return <span className='text-gray-400 italic text-xs'>Never</span>;
        }
        const dateStr = new Date(row.expiryDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        const isExpired = new Date(row.expiryDate) < new Date();

        return (
          <span
            className={`font-medium text-xs flex items-center gap-1.5 ${
              isExpired ? 'text-red-500 font-bold' : 'text-gray-500'
            }`}
          >
            <Calendar className='w-3.5 h-3.5 text-gray-400' />
            <span>{dateStr}</span>
            {isExpired && (
              <span className='px-1.5 py-0.2 rounded bg-red-100 text-red-600 text-[9px] font-bold'>
                Expired
              </span>
            )}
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
          onClick={() => toggleCouponStatus(row)}
          title='Click to toggle status'
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
            row.isActive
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
        title='Coupons & Promotional Offers'
        description='Create discount codes, set minimum purchase thresholds, and manage store promotions.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search coupons by code...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered || discountTypeFilter !== 'all'}
            onReset={() => {
              resetParams();
              setDiscountTypeFilter('all');
            }}
            filters={
              <>
                <Select
                  icon={Tag}
                  value={discountTypeFilter}
                  options={[
                    { label: 'All Discount Types', value: 'all' },
                    { label: 'Percentage (%)', value: 'percentage' },
                    { label: 'Fixed Amount (₹)', value: 'fixed' },
                  ]}
                  onChange={(val) => setDiscountTypeFilter(val)}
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
              <button
                type='button'
                onClick={openCreateModal}
                className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 text-xs font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap'
              >
                <Plus className='w-4 h-4 text-secondary-300' />
                <span>Create Coupon</span>
              </button>
            }
          />
        }
      />

      <MasterTable<CouponRecord>
        data={coupons}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No coupons found. Click "Create Coupon" to add your first promotional discount.'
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
            <button
              type='button'
              onClick={() => openEditModal(row)}
              className='p-1.5 rounded-lg text-primary-700 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-200/60 shadow-2xs'
              title='Edit Coupon'
            >
              <Edit2 className='w-3.5 h-3.5' />
            </button>
            <button
              type='button'
              onClick={() => setDeletingCoupon(row)}
              className='p-1.5 rounded-lg text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition-colors cursor-pointer shadow-2xs'
              title='Delete Coupon'
            >
              <Trash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        )}
      />

      {/* Dedicated Coupon Form Modal Component */}
      <CouponFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCoupon={editingCoupon}
      />

      {/* Universal Reusable Delete Modal Component */}
      <DeleteModal
        isOpen={Boolean(deletingCoupon)}
        onClose={() => setDeletingCoupon(null)}
        onConfirm={handleDeleteConfirm}
        title='Delete Coupon?'
        itemName={deletingCoupon?.code}
        isLoading={deleteCouponMutation.isPending}
      />
    </div>
  );
}
