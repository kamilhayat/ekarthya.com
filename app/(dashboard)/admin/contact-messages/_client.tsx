'use client';

import { useState } from 'react';
import {
  MessageSquare,
  Mail,
  Calendar,
  Trash2,
  CheckCircle2,
  Eye,
  X,
  Filter,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import DeleteModal from '@/components/misc/DeleteModal';
import Select from '@/components/ui/select';
import {
  useContactMessages,
  useMarkContactMessageRead,
  useDeleteContactMessage,
} from '@/hooks/useContactMessages';
import { useTableParams } from '@/hooks/useTableParams';

interface ContactMessageRecord {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminContactMessagesClient() {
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
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessageRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading } = useContactMessages({
    search: searchQuery,
    status: statusFilter as 'all' | 'read' | 'unread',
    dateRange: dateFilter,
    page,
    limit,
  });

  const markReadMutation = useMarkContactMessageRead();
  const deleteMutation = useDeleteContactMessage();

  const messages = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  const confirmDelete = () => {
    if (deletingId) {
      deleteMutation.mutate(deletingId, {
        onSuccess: () => setDeletingId(null),
      });
    }
  };

  const columns: Column<ContactMessageRecord>[] = [
    {
      header: 'From',
      accessorKey: 'name',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-56'>
          <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 text-secondary-400 flex items-center justify-center shrink-0 shadow-xs'>
            <MessageSquare className='w-4 h-4' />
          </div>
          <div className='min-w-0'>
            <p className='font-bold text-primary-700 text-sm truncate'>{row.name}</p>
            <span className='text-[10px] text-gray-400 font-medium block truncate'>
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Subject',
      accessorKey: 'subject',
      render: (row) => (
        <div className='min-w-0 max-w-xs'>
          <p className='font-semibold text-gray-800 truncate'>{row.subject}</p>
          <p className='text-[11px] text-gray-400 truncate'>{row.message}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'isRead',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
            row.isRead
              ? 'bg-gray-100 text-gray-600 border border-gray-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {row.isRead ? 'Read' : 'Unread'}
        </span>
      ),
    },
    {
      header: 'Received',
      accessorKey: 'createdAt',
      render: (row) => {
        const formattedDate = new Date(row.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
        return (
          <div className='flex items-center gap-1.5 text-xs text-gray-500 font-medium whitespace-nowrap'>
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
            onClick={() => {
              setSelectedMessage(row);
              if (!row.isRead) {
                markReadMutation.mutate(row._id);
              }
            }}
            className='p-2 rounded-xl text-primary-600 bg-primary-50 hover:bg-primary-100 transition-colors cursor-pointer'
            title='View message'
          >
            <Eye className='w-4 h-4' />
          </button>
          {!row.isRead && (
            <button
              type='button'
              onClick={() => markReadMutation.mutate(row._id)}
              className='p-2 rounded-xl text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer'
              title='Mark as read'
            >
              <CheckCircle2 className='w-4 h-4' />
            </button>
          )}
          <button
            type='button'
            onClick={() => setDeletingId(row._id)}
            className='p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
            title='Delete message'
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
        title='Contact Messages'
        description='Customer inquiries submitted via the contact form'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by name, email, subject...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered}
            onReset={resetParams}
            filters={
              <>
                <Select
                  icon={Filter}
                  value={statusFilter}
                  options={[
                    { label: 'All Messages', value: 'all' },
                    { label: 'Unread', value: 'unread' },
                    { label: 'Read', value: 'read' },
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

      <MasterTable<ContactMessageRecord>
        data={messages}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No contact messages yet.'
        serverPagination={{
          currentPage: page,
          totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (newPage) => setParam('page', newPage),
          onPageSizeChange: (newLimit) => setParam('limit', newLimit),
        }}
      />

      {selectedMessage && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
          <div
            className='absolute inset-0 bg-black/40 backdrop-blur-xs'
            onClick={() => setSelectedMessage(null)}
          />
          <div className='relative bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-lg p-6 space-y-4'>
            <div className='flex items-start justify-between gap-3'>
              <div>
                <h3 className='font-serif text-xl font-bold text-gray-900'>
                  {selectedMessage.subject}
                </h3>
                <p className='text-xs text-gray-500 mt-1 flex items-center gap-1.5'>
                  <Mail className='w-3.5 h-3.5' />
                  {selectedMessage.name} · {selectedMessage.email}
                </p>
              </div>
              <button
                type='button'
                onClick={() => setSelectedMessage(null)}
                className='p-2 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 cursor-pointer'
              >
                <X className='w-4 h-4' />
              </button>
            </div>

            <p className='text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-2xl p-4 border border-gray-100'>
              {selectedMessage.message}
            </p>

            <p className='text-[11px] text-gray-400 flex items-center gap-1.5'>
              <Calendar className='w-3.5 h-3.5' />
              {new Date(selectedMessage.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}

      <DeleteModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={confirmDelete}
        title='Delete Message'
        description='Are you sure you want to delete this contact message? This cannot be undone.'
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
