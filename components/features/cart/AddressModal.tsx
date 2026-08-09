'use client';

import { useAddresses } from '@/hooks/useAddresses';
import { X, Check, Plus, Home, Briefcase, MapPin, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AddressForm from '@/components/forms/AddressForm';
import { useState } from 'react';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAddressId?: string | null;
  onSelectAddress?: (id: string) => void;
}

export default function AddressModal({
  isOpen,
  onClose,
  selectedAddressId,
  onSelectAddress,
}: AddressModalProps) {
  const { data: addressesList = [] } = useAddresses();
  const [isAddingNew, setIsAddingNew] = useState(false);

  const addresses = addressesList.length > 0 ? addressesList : [];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className='fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-5'>
        {/* Soft Glass Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className='fixed inset-0 bg-black/40 backdrop-blur-sm'
        />

        {/* Clean Sleek Floating White Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className='relative w-full max-w-xl bg-white rounded-3xl p-5 sm:p-6 shadow-2xl z-10 border border-gray-100 space-y-4 max-h-[88vh] flex flex-col'
        >
          {/* Header */}
          <div className='flex items-center justify-between pb-3 border-b border-gray-100 shrink-0'>
            <div>
              <h3 className='font-serif text-xl sm:text-2xl font-bold text-[#0F382C]'>
                {isAddingNew ? 'Add New Address' : 'Select Address'}
              </h3>
              <p className='text-xs text-gray-500 mt-0.5 font-medium'>
                {isAddingNew
                  ? 'Enter your shipping details'
                  : `Select delivery location (${addresses.length} saved)`}
              </p>
            </div>
            <button
              onClick={onClose}
              className='p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          {!isAddingNew ? (
            /* Saved Addresses List View (MongoDB database fetched) */
            <div className='space-y-3.5 flex-1 flex flex-col min-h-0'>
              <div className='space-y-2.5 overflow-y-auto pr-1 max-h-105 flex-1 custom-scrollbar'>
                {addresses.map((addr: any) => {
                  const isSelected = selectedAddressId === addr.id;
                  const Icon =
                    addr.label.toLowerCase().includes('office') ||
                      addr.label.toLowerCase().includes('work')
                      ? Briefcase
                      : addr.label.toLowerCase().includes('home')
                        ? Home
                        : MapPin;

                  return (
                    <div
                      key={addr.id}
                      onClick={() => {
                        if (onSelectAddress) onSelectAddress(addr.id);
                        onClose();
                      }}
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3.5 ${isSelected
                        ? 'bg-[#FFF0F2] border-[#D9777F] shadow-sm'
                        : 'bg-white border-gray-200 hover:border-pink-300'
                        }`}
                    >
                      <div className='flex items-start gap-3 min-w-0'>
                        <div
                          className={`p-2 rounded-xl text-white mt-0.5 shrink-0 ${isSelected ? 'bg-[#0F382C]' : 'bg-gray-400'
                            }`}
                        >
                          <Icon className='w-4 h-4' />
                        </div>
                        <div className='space-y-0.5 min-w-0'>
                          <div className='flex items-center gap-2'>
                            <span className='font-bold text-[#0F382C] text-sm truncate'>
                              {addr.name}
                            </span>
                            <span className='px-2 py-0.5 rounded-md bg-pink-100/70 text-[#D9777F] text-[10px] font-extrabold border border-pink-200/50 uppercase tracking-wider shrink-0'>
                              {addr.label}
                            </span>
                          </div>

                          <p className='text-xs text-gray-600 leading-relaxed font-medium line-clamp-2'>
                            {addr.address}
                          </p>

                          <p className='text-[11px] text-gray-500 font-semibold pt-0.5 flex items-center gap-1'>
                            <Phone className='w-3 h-3 text-[#D9777F]' />
                            <span>{addr.phone}</span>
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${isSelected
                          ? 'bg-[#0F382C] border-[#0F382C] text-[#D4AF37]'
                          : 'border-gray-300 bg-white'
                          }`}
                      >
                        {isSelected && <Check className='w-3.5 h-3.5 stroke-3' />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add New Address Action Button */}
              <button
                type='button'
                onClick={() => setIsAddingNew(true)}
                className='w-full py-3 px-4 rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/50 hover:bg-pink-50 text-[#0F382C] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0'
              >
                <Plus className='w-4 h-4 text-[#D9777F]' />
                <span>Add New Address</span>
              </button>
            </div>
          ) : (
            /* Address Creation Form (Direct DB save) */
            <div className='flex-1 overflow-y-auto pr-1 custom-scrollbar min-h-0'>
              <AddressForm
                onCancel={() => setIsAddingNew(false)}
                onSuccess={() => setIsAddingNew(false)}
              />
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
