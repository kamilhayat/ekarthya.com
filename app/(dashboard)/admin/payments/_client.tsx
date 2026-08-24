'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Banknote,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  RotateCcw,
  Copy,
  CheckCheck,
  Edit3,
  User,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import {
  useAdminPayments,
  useUpdatePaymentStatus,
  PaymentRecord,
} from '@/hooks/usePayments';
import { useTableParams } from '@/hooks/useTableParams';
import { formatCurrency } from '@/lib/utils';
import { PaymentStatus } from '@/server/models/payment.model';
import { toast } from 'sonner';

export default function AdminPaymentsClient() {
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

  const methodFilter = getParam('paymentMethod', 'all');
  const statusFilter = getParam('paymentStatus', 'all');

  const { data, isLoading } = useAdminPayments({
    search: searchQuery,
    paymentMethod: methodFilter,
    paymentStatus: statusFilter,
    dateRange: dateFilter,
    page,
    limit,
  });

  const payments = data?.data || [];
  const kpis = data?.kpis || {
    totalCollected: 0,
    onlineVolume: 0,
    onlineCount: 0,
    pendingCodAmount: 0,
    pendingCodCount: 0,
    failedCount: 0,
  };
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  const updatePaymentStatusMutation = useUpdatePaymentStatus();

  // Status Edit Modal State
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(null);
  const [newStatus, setNewStatus] = useState<PaymentStatus>('paid');
  const [adminNotes, setAdminNotes] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenEditModal = (payment: PaymentRecord) => {
    setEditingPayment(payment);
    setNewStatus(payment.paymentStatus);
    setAdminNotes(payment.adminNotes || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayment) return;

    await updatePaymentStatusMutation.mutateAsync({
      paymentId: editingPayment.id,
      status: newStatus,
      adminNotes: adminNotes.trim(),
    });

    setEditingPayment(null);
  };

  const columns: Column<PaymentRecord>[] = [
    {
      header: 'Transaction / Order',
      accessorKey: 'orderNumber',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-44'>
          <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0 shadow-2xs text-primary-600'>
            {row.paymentMethod === 'online' ? (
              <CreditCard className='w-4.5 h-4.5' />
            ) : (
              <Banknote className='w-4.5 h-4.5 text-emerald-600' />
            )}
          </div>
          <div className='min-w-0 space-y-0.5'>
            <div className='flex items-center gap-1.5'>
              <Link
                href={`/admin/orders/${row.orderId}`}
                className='font-bold text-primary-700 hover:text-primary-800 font-mono tracking-wider text-xs uppercase hover:underline'
              >
                #{row.orderNumber}
              </Link>
            </div>
            <p className='text-[11px] text-gray-500 font-medium'>
              {new Date(row.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      render: (row) => (
        <div className='min-w-36 space-y-0.5'>
          <p className='font-semibold text-gray-900 text-xs flex items-center gap-1.5 truncate'>
            <User className='w-3.5 h-3.5 text-gray-400 shrink-0' />
            {row.customerName}
          </p>
          <p className='text-[11px] text-gray-500 truncate'>
            {row.customerEmail || row.customerPhone || '—'}
          </p>
        </div>
      ),
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      render: (row) => (
        <div className='min-w-24'>
          <span className='font-mono font-bold text-sm text-[#0F382C]'>
            {formatCurrency(row.amount)}
          </span>
          <p className='text-[10px] text-gray-400 font-medium uppercase'>
            {row.currency}
          </p>
        </div>
      ),
    },
    {
      header: 'Method',
      accessorKey: 'paymentMethod',
      render: (row) => (
        <div className='min-w-32'>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              row.paymentMethod === 'online'
                ? 'bg-blue-50/80 text-blue-700 border-blue-200/70'
                : 'bg-emerald-50/80 text-emerald-800 border-emerald-200/70'
            }`}
          >
            {row.paymentMethod === 'online' ? (
              <CreditCard className='w-3.5 h-3.5 text-blue-600' />
            ) : (
              <Banknote className='w-3.5 h-3.5 text-emerald-600' />
            )}
            {row.paymentMethod === 'online' ? 'Online (Razorpay)' : 'Cash on Delivery'}
          </span>
        </div>
      ),
    },
    {
      header: 'Gateway Reference',
      accessorKey: 'razorpayPaymentId',
      render: (row) => {
        if (row.paymentMethod === 'online' && row.razorpayPaymentId) {
          return (
            <div className='flex items-center gap-1.5 min-w-36'>
              <span className='font-mono text-xs text-gray-700 bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-md truncate max-w-36'>
                {row.razorpayPaymentId}
              </span>
              <button
                type='button'
                onClick={() => handleCopy(row.razorpayPaymentId!, row.id)}
                className='p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors'
                title='Copy Payment ID'
              >
                {copiedId === row.id ? (
                  <CheckCheck className='w-3.5 h-3.5 text-emerald-600' />
                ) : (
                  <Copy className='w-3.5 h-3.5' />
                )}
              </button>
            </div>
          );
        }

        return (
          <span className='text-xs text-gray-400 italic'>
            {row.paymentMethod === 'cod' ? 'Manual Cash Collection' : '—'}
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'paymentStatus',
      render: (row) => {
        const styles = {
          paid: 'bg-emerald-100/80 text-emerald-800 border-emerald-200',
          pending: 'bg-amber-100/80 text-amber-800 border-amber-200',
          failed: 'bg-red-100/80 text-red-700 border-red-200',
          refunded: 'bg-purple-100/80 text-purple-800 border-purple-200',
        }[row.paymentStatus] || 'bg-gray-100 text-gray-700 border-gray-200';

        const Icon = {
          paid: CheckCircle2,
          pending: Clock,
          failed: AlertCircle,
          refunded: RotateCcw,
        }[row.paymentStatus] || Clock;

        return (
          <div className='space-y-1 min-w-24'>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${styles}`}
            >
              <Icon className='w-3 h-3' />
              {row.paymentStatus}
            </span>
            {row.paidAt && row.paymentStatus === 'paid' && (
              <p className='text-[10px] text-gray-400'>
                Paid on {new Date(row.paidAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: 'Admin Note',
      accessorKey: 'adminNotes',
      render: (row) =>
        row.adminNotes ? (
          <p className='text-xs text-gray-600 italic truncate max-w-40 bg-gray-50/80 px-2 py-1 rounded border border-gray-100'>
            {row.adminNotes}
          </p>
        ) : (
          <span className='text-xs text-gray-300'>—</span>
        ),
    },
  ];

  return (
    <div className='space-y-6'>
      {/* Top Heading */}
      <HeadingBar
        title='Payments & Transactions'
        description='Audit online Razorpay payments, monitor COD collections, and verify financial reconciliations.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by order #, payment ID, customer name...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered || methodFilter !== 'all' || statusFilter !== 'all'}
            onReset={() => {
              resetParams();
              setParam('paymentMethod', 'all');
              setParam('paymentStatus', 'all');
            }}
            filters={
              <div className='flex items-center gap-2.5 flex-wrap sm:flex-nowrap'>
                <Select
                  icon={CreditCard}
                  value={methodFilter}
                  options={[
                    { label: 'All Methods', value: 'all' },
                    { label: 'Online (Razorpay)', value: 'online' },
                    { label: 'Cash on Delivery', value: 'cod' },
                  ]}
                  onChange={(val) => setParam('paymentMethod', val)}
                />
                <Select
                  icon={CheckCircle2}
                  value={statusFilter}
                  options={[
                    { label: 'All Statuses', value: 'all' },
                    { label: 'Paid', value: 'paid' },
                    { label: 'Pending', value: 'pending' },
                    { label: 'Failed', value: 'failed' },
                    { label: 'Refunded', value: 'refunded' },
                  ]}
                  onChange={(val) => setParam('paymentStatus', val)}
                />
              </div>
            }
          />
        }
      />

      {/* Top Analytical KPI Metric Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        {/* Total Collected Revenue */}
        <div className='rounded-2xl border border-emerald-100 bg-linear-to-br from-emerald-50/50 via-white to-white p-4 sm:p-5 shadow-xs space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-[11px] font-bold uppercase tracking-wider text-emerald-800'>
              Total Revenue Collected
            </span>
            <div className='w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs'>
              <TrendingUp className='w-4.5 h-4.5' />
            </div>
          </div>
          <div>
            <p className='text-2xl font-bold font-mono text-[#0F382C]'>
              {formatCurrency(kpis.totalCollected)}
            </p>
            <p className='text-[11px] text-gray-500 mt-0.5 font-medium'>
              Across all paid orders
            </p>
          </div>
        </div>

        {/* Razorpay Online Volume */}
        <div className='rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50/50 via-white to-white p-4 sm:p-5 shadow-xs space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-[11px] font-bold uppercase tracking-wider text-blue-800'>
              Online Razorpay Volume
            </span>
            <div className='w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs'>
              <CreditCard className='w-4.5 h-4.5' />
            </div>
          </div>
          <div>
            <p className='text-2xl font-bold font-mono text-blue-900'>
              {formatCurrency(kpis.onlineVolume)}
            </p>
            <p className='text-[11px] text-blue-600 mt-0.5 font-semibold'>
              {kpis.onlineCount} online transaction{kpis.onlineCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Pending COD Cash */}
        <div className='rounded-2xl border border-amber-100 bg-linear-to-br from-amber-50/50 via-white to-white p-4 sm:p-5 shadow-xs space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-[11px] font-bold uppercase tracking-wider text-amber-800'>
              Pending COD Collections
            </span>
            <div className='w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-2xs'>
              <Clock className='w-4.5 h-4.5' />
            </div>
          </div>
          <div>
            <p className='text-2xl font-bold font-mono text-amber-900'>
              {formatCurrency(kpis.pendingCodAmount)}
            </p>
            <p className='text-[11px] text-amber-700 mt-0.5 font-semibold'>
              {kpis.pendingCodCount} order{kpis.pendingCodCount !== 1 ? 's' : ''} awaiting cash
            </p>
          </div>
        </div>

        {/* Failed / Issues */}
        <div className='rounded-2xl border border-rose-100 bg-linear-to-br from-rose-50/50 via-white to-white p-4 sm:p-5 shadow-xs space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-[11px] font-bold uppercase tracking-wider text-rose-800'>
              Failed / Issues
            </span>
            <div className='w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shadow-2xs'>
              <AlertCircle className='w-4.5 h-4.5' />
            </div>
          </div>
          <div>
            <p className='text-2xl font-bold font-mono text-rose-900'>
              {kpis.failedCount}
            </p>
            <p className='text-[11px] text-rose-600 mt-0.5 font-semibold'>
              Failed payment attempts
            </p>
          </div>
        </div>
      </div>

      {/* Main Transactions Master Table */}
      <MasterTable<PaymentRecord>
        data={payments}
        columns={columns}
        keyExtractor={(row) => row.id}
        isLoading={isLoading}
        emptyMessage='No payment records found matching your filters.'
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
              onClick={() => handleOpenEditModal(row)}
              className='p-1.5 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-200 shadow-2xs inline-flex'
              title='Update Payment Status'
            >
              <Edit3 className='w-3.5 h-3.5' />
            </button>
            <Link
              href={`/admin/orders/${row.orderId}`}
              className='p-1.5 rounded-lg text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors cursor-pointer border border-primary-200/60 shadow-2xs inline-flex'
              title='View Full Order Details'
            >
              <Eye className='w-3.5 h-3.5' />
            </Link>
          </div>
        )}
      />

      {/* Edit Payment Status Modal */}
      {editingPayment && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4'>
          <div className='w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150'>
            <div className='flex items-center justify-between border-b border-gray-100 pb-3'>
              <div>
                <h3 className='font-serif text-lg font-bold text-[#0F382C]'>
                  Update Payment Status
                </h3>
                <p className='text-xs text-gray-500 font-mono'>
                  Order #{editingPayment.orderNumber} · {formatCurrency(editingPayment.amount)}
                </p>
              </div>
              <button
                type='button'
                onClick={() => setEditingPayment(null)}
                className='text-gray-400 hover:text-gray-700 text-sm font-bold p-1'
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStatus} className='space-y-4'>
              <div className='space-y-1.5'>
                <label className='text-xs font-bold text-gray-700'>
                  Payment Status
                </label>
                <div className='grid grid-cols-2 gap-2'>
                  {(['paid', 'pending', 'failed', 'refunded'] as PaymentStatus[]).map((status) => (
                    <button
                      key={status}
                      type='button'
                      onClick={() => setNewStatus(status)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                        newStatus === status
                          ? 'bg-primary-500 border-primary-500 text-white shadow-xs'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className='space-y-1.5'>
                <label className='text-xs font-bold text-gray-700'>
                  Admin Remark / Cash Collection Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder='e.g., Cash collected by delivery partner, or refund reference #...'
                  className='w-full p-3 rounded-xl border border-gray-200 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500'
                />
              </div>

              <div className='flex items-center justify-end gap-2.5 pt-2'>
                <button
                  type='button'
                  onClick={() => setEditingPayment(null)}
                  className='px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={updatePaymentStatusMutation.isPending}
                  className='px-5 py-2.5 rounded-xl bg-primary-500 text-xs font-bold text-white shadow-xs hover:bg-primary-600 transition-colors disabled:opacity-50'
                >
                  {updatePaymentStatusMutation.isPending ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
