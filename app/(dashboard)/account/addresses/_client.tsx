'use client';

import { useState } from 'react';
import {
  MapPin,
  Home,
  Briefcase,
  Trash2,
  Edit2,
  Plus,
  CheckCircle2,
  X,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import DeleteModal from '@/components/misc/DeleteModal';
import AddressForm from '@/components/forms/AddressForm';
import { useAddresses, useRemoveAddress, SavedAddress } from '@/hooks/useAddresses';
import { useTableParams } from '@/hooks/useTableParams';
import { motion, AnimatePresence } from 'framer-motion';

export default function AddressesClient() {
  const {
    searchQuery,
    page,
    limit,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const { data: addressesList = [], isLoading } = useAddresses();
  const removeAddressMutation = useRemoveAddress();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Client-side search filtering
  const addresses = (addressesList as SavedAddress[]) || [];
  const filtered = addresses.filter((item: SavedAddress) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      item.label.toLowerCase().includes(q)
    );
  });

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const paginatedData = filtered.slice((page - 1) * limit, page * limit);

  const handleOpenCreateModal = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (addr: SavedAddress) => {
    setEditingAddress(addr);
    setIsModalOpen(true);
  };

  const columns: Column<SavedAddress>[] = [
    {
      header: 'Label & Name',
      render: (row) => {
        const isSelected = selectedAddressId === row.id;
        const Icon =
          row.label.toLowerCase().includes('office') ||
          row.label.toLowerCase().includes('work')
            ? Briefcase
            : row.label.toLowerCase().includes('home')
            ? Home
            : MapPin;

        return (
          <div className='flex items-center gap-3 py-1'>
            <div
              className={`p-2.5 rounded-xl text-white shrink-0 ${
                isSelected ? 'bg-primary-600' : 'bg-gray-400'
              }`}
            >
              <Icon className='w-4 h-4' />
            </div>
            <div className='min-w-0'>
              <div className='flex items-center gap-2'>
                <p className='font-bold text-gray-900 text-sm truncate max-w-50 sm:max-w-xs'>
                  {row.name}
                </p>
                <span className='px-2 py-0.5 rounded-md bg-primary-50 text-secondary-400 text-[10px] font-extrabold border border-primary-100 uppercase tracking-wider shrink-0'>
                  {row.label}
                </span>
                {isSelected && (
                  <span className='px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex items-center gap-1 shrink-0'>
                    <CheckCircle2 className='w-3 h-3 text-emerald-600' /> Default
                  </span>
                )}
              </div>
              <span className='text-xs text-gray-400 font-medium block truncate'>
                {row.phone} {row.email ? `• ${row.email}` : ''}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Complete Address',
      render: (row) => (
        <p className='text-xs sm:text-sm text-gray-700 font-medium max-w-xs sm:max-w-sm line-clamp-2 leading-relaxed'>
          {row.address} {row.state ? `, ${row.state}` : ''} {row.pincode ? `- ${row.pincode}` : ''}
        </p>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const isSelected = selectedAddressId === row.id;
        return (
          <div className='flex items-center justify-end gap-2'>
            {!isSelected && (
              <button
                onClick={() => selectAddress(row.id)}
                className='px-3 py-1.5 rounded-xl text-xs font-bold bg-primary-600 text-white hover:bg-primary-600 transition-all cursor-pointer shadow-xs'
              >
                Set Default
              </button>
            )}

            <button
              type='button'
              onClick={() => handleOpenEditModal(row)}
              className='p-2 rounded-xl text-gray-500 hover:text-primary-700 hover:bg-gray-100 transition-colors cursor-pointer'
              title='Edit Address'
            >
              <Edit2 className='w-4 h-4' />
            </button>

            <button
              type='button'
              onClick={() => setDeleteTargetId(row.id)}
              className='p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer'
              title='Remove Address'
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
        title='Saved Delivery Addresses'
        description='Manage shipping locations for faster checkout & seamless order delivery'
        filterBar={
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={handleOpenCreateModal}
              className='flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-bold hover:bg-primary-600 transition-all cursor-pointer shadow-sm shrink-0'
            >
              <Plus className='w-4 h-4 text-secondary-300' />
              <span>Add New Address</span>
            </button>

            <MasterFilter
              searchable
              searchQuery={searchQuery}
              searchPlaceholder='Search by name, address...'
              onSearchChange={(q) => setParam('q', q)}
              showReset={isFiltered}
              onReset={resetParams}
            />
          </div>
        }
      />

      <MasterTable
        columns={columns}
        data={paginatedData}
        keyExtractor={(row) => row.id}
        isLoading={isLoading}
        emptyMessage='No saved delivery addresses found.'
        serverPagination={{
          currentPage: page,
          totalPages: totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (p) => setParam('page', p.toString()),
          onPageSizeChange: (l) => setParam('limit', l.toString()),
        }}
      />

      {/* Add / Edit Address Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className='fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-5'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className='fixed inset-0 bg-black/40 backdrop-blur-xs'
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className='relative w-full max-w-xl bg-white rounded-3xl p-5 sm:p-6 shadow-2xl z-10 border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto'
            >
              <div className='flex items-center justify-between pb-3 border-b border-gray-100'>
                <div>
                  <h3 className='font-serif text-xl font-bold text-primary-700'>
                    {editingAddress ? 'Edit Shipping Address' : 'Add New Shipping Address'}
                  </h3>
                  <p className='text-xs text-gray-500 font-medium'>
                    {editingAddress
                      ? 'Update address details synced with MongoDB'
                      : 'Saved directly to your account & synced with MongoDB'}
                  </p>
                </div>
                <button
                  type='button'
                  onClick={() => setIsModalOpen(false)}
                  className='p-1.5 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors'
                >
                  <X className='w-4 h-4' />
                </button>
              </div>

              <AddressForm
                initialData={editingAddress}
                onCancel={() => setIsModalOpen(false)}
                onSuccess={() => setIsModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete/Remove Confirmation Modal */}
      {deleteTargetId && (
        <DeleteModal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          onConfirm={() => {
            if (deleteTargetId) {
              removeAddressMutation.mutate(deleteTargetId);
              setDeleteTargetId(null);
            }
          }}
          title='Remove Delivery Address?'
          description='Are you sure you want to remove this saved address from your account?'
        />
      )}
    </div>
  );
}
