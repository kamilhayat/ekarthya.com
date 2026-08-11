'use client';

import { useState } from 'react';
import { Mail, Calendar, Trash2, CheckCircle2, XCircle, Power, Filter } from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import DeleteModal from '@/components/misc/DeleteModal';
import Select from '@/components/ui/select';
import {
  useNewsletters,
  useToggleNewsletterStatus,
  useDeleteNewsletter,
} from '@/hooks/useNewsletters';
import { useTableParams } from '@/hooks/useTableParams';

interface NewsletterRecord {
  _id: string;
  email: string;
  isSubscribed: boolean;
  subscribedAt: string;
  createdAt: string;
}

export default function AdminNewslettersClient() {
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

  const { data, isLoading } = useNewsletters({
    search: searchQuery,
    status: statusFilter,
    dateRange: dateFilter,
    page,
    limit,
  });

  const subscribers = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  const toggleStatusMutation = useToggleNewsletterStatus();
  const deleteSubscriberMutation = useDeleteNewsletter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  const confirmDelete = () => {
    if (deletingId) {
      deleteSubscriberMutation.mutate(deletingId);
      setDeletingId(null);
    }
  };

  const columns: Column<NewsletterRecord>[] = [
    {
      header: 'Subscriber Email',
      accessorKey: 'email',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-56'>
          <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 text-secondary-400 flex items-center justify-center shrink-0 shadow-xs'>
            <Mail className='w-4 h-4' />
          </div>
          <div className='min-w-0'>
            <p className='font-bold text-primary-700 text-sm truncate'>{row.email}</p>
            <span className='text-[10px] text-gray-400 font-medium block truncate'>
              VIP Club Member
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Status & Toggle',
      accessorKey: 'isSubscribed',
      render: (row) => (
        <div className='flex items-center gap-2 min-w-44'>
          <button
            type='button'
            onClick={() => handleToggleStatus(row._id)}
            disabled={toggleStatusMutation.isPending}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${row.isSubscribed
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300'
                : 'bg-red-50 text-red-700 border-red-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300'
              }`}
            title='Click to toggle Active / Inactive status'
          >
            {row.isSubscribed ? (
              <>
                <CheckCircle2 className='w-3.5 h-3.5 text-emerald-600' />
                <span>Active</span>
              </>
            ) : (
              <>
                <XCircle className='w-3.5 h-3.5 text-red-500' />
                <span>Inactive</span>
              </>
            )}
          </button>
        </div>
      ),
    },
    {
      header: 'Subscribed Date',
      accessorKey: 'subscribedAt',
      render: (row) => {
        const formattedDate = row.subscribedAt
          ? new Date(row.subscribedAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
          : 'N/A';

        return (
          <div className='flex items-center gap-2 text-xs font-medium text-gray-600 min-w-44'>
            <Calendar className='w-3.5 h-3.5 text-gray-400' />
            <span>{formattedDate}</span>
          </div>
        );
      },
    },
    {
      header: 'Actions',
      accessorKey: '_id',
      align: 'right',
      render: (row) => (
        <div className='flex items-center justify-end gap-1'>
          <button
            type='button'
            onClick={() => setDeletingId(row._id)}
            className='p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
            title='Delete Subscriber'
          >
            <Trash2 className='w-4 h-4' />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className='space-y-6 pb-12'>
      <HeadingBar
        title='Newsletter Subscribers'
        description='Manage email subscribers collected from storefront VIP newsletter card'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by email...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered}
            onReset={resetParams}
            filters={
              <>
                <Select
                  icon={Power}
                  value={statusFilter}
                  options={[
                    { label: 'All Statuses', value: 'all' },
                    { label: 'Active', value: 'subscribed' },
                    { label: 'Inactive', value: 'unsubscribed' },
                  ]}
                  onChange={(val) => setParam('status', val)}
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
          />
        }
      />

      <MasterTable<NewsletterRecord>
        data={subscribers}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No newsletter subscribers found.'
        serverPagination={{
          currentPage: page,
          totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (newPage) => setParam('page', newPage),
          onPageSizeChange: (newLimit) => setParam('limit', newLimit),
        }}
      />

      <DeleteModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={confirmDelete}
        title='Remove Subscriber'
        description='Are you sure you want to remove this email subscriber from the database?'
      />
    </div>
  );
}
