'use client';

import React from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  itemName?: string;
  isLoading?: boolean;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Confirmation',
  description,
  itemName,
  isLoading = false,
}: DeleteModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70'>
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className='bg-white rounded-3xl border border-pink-100 shadow-2xl w-full max-w-sm p-6 space-y-4 text-center relative overflow-hidden'
          >
            {/* Close Icon */}
            <button
              type='button'
              onClick={onClose}
              disabled={isLoading}
              className='absolute right-4 top-4 p-1 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer'
            >
              <X className='w-4 h-4' />
            </button>

            {/* Glowing Icon Badge */}
            <div className='w-14 h-14 rounded-2xl bg-secondary-50 border border-secondary-100 flex items-center justify-center mx-auto shadow-xs ring-4 ring-secondary-50/60 shrink-0'>
              <AlertTriangle className='w-7 h-7 text-secondary-400' />
            </div>

            {/* Content */}
            <div className='space-y-1.5 min-w-0'>
              <h3 className='font-serif text-xl font-bold text-primary-300'>
                {title}
              </h3>
              <p className='text-xs text-gray-500 font-medium leading-relaxed px-1'>
                {description ? (
                  description
                ) : itemName ? (
                  <>
                    Are you sure you want to delete{' '}
                    <span className='font-bold text-primary-300 bg-secondary-50 px-2 py-0.5 rounded-md border border-secondary-100/80 inline-block my-0.5'>
                      "{itemName}"
                    </span>
                    ? This action cannot be undone.
                  </>
                ) : (
                  'Are you sure you want to delete this record? This action cannot be undone.'
                )}
              </p>
            </div>

            {/* Action Buttons */}
            <div className='flex items-center justify-center gap-2.5 pt-2'>
              <button
                type='button'
                onClick={onClose}
                disabled={isLoading}
                className='flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-all cursor-pointer disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                type='button'
                disabled={isLoading}
                onClick={onConfirm}
                className='flex-1 py-2.5 px-4 rounded-xl bg-secondary-50 text-secondary-400 border border-secondary-200 hover:bg-secondary-400 hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-2xs'
              >
                {isLoading && (
                  <Loader2 className='w-4 h-4 animate-spin text-current' />
                )}
                <span>Delete</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
