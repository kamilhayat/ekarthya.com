'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema, CheckoutFormData } from '@/server/schemas';
import { formatCurrency } from '@/lib/utils';
import { Calendar, ShieldCheck, Banknote, CreditCard, MessageSquare, X, Check, PenLine } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PrimaryInput from '@/components/forms/PrimaryInput';
import SubmitButton from '@/components/misc/SubmitButton';

interface CheckoutFormProps {
  totalAmount: number;
  onSubmit: (data: CheckoutFormData) => void;
  isLoading?: boolean;
}

export default function CheckoutForm({
  totalAmount,
  onSubmit,
  isLoading = false,
}: CheckoutFormProps) {
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'online',
      customNote: '',
    },
  });

  const paymentMethod = watch('paymentMethod');
  const customNote = watch('customNote') || '';
  const [tempNote, setTempNote] = useState('');

  const openNoteModal = () => {
    setTempNote(customNote);
    setIsNoteModalOpen(true);
  };

  const saveNoteModal = () => {
    setValue('customNote', tempNote);
    setIsNoteModalOpen(false);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 pt-2'>
        {/* Side-by-side: Preferred Delivery Date & Add Custom Note Button */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 items-end'>
          <div>
            <PrimaryInput
              control={control}
              name='deliveryDate'
              label='Preferred Delivery Date'
              icon={Calendar}
              type='date'
            />
          </div>

          <div className='space-y-1.5'>
            <label className='flex items-center gap-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider'>
              <MessageSquare className='w-3.5 h-3.5 text-primary-500' />
              <span>Card / Order Note</span>
            </label>
            <button
              type='button'
              onClick={openNoteModal}
              className={`w-full h-11.5 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer shadow-2xs ${customNote.trim()
                  ? 'bg-pink-50/70 border-primary-300 text-primary-700 hover:bg-pink-100/70'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-pink-50/30'
                }`}
            >
              <span className='truncate max-w-35'>
                {customNote.trim() ? customNote : 'Add Custom Note'}
              </span>
              <span className='flex items-center gap-1 text-[11px] font-bold text-primary-600 shrink-0 bg-white/80 px-2 py-0.5 rounded-lg border border-pink-100'>
                <PenLine className='w-3 h-3' />
                {customNote.trim() ? 'Edit' : '+ Add'}
              </span>
            </button>
          </div>
        </div>

        <div className='space-y-2'>
          <label className='text-xs font-bold text-gray-800 uppercase tracking-wider'>
            Payment Method
          </label>
          <Controller
            control={control}
            name='paymentMethod'
            render={({ field }) => (
              <div className='space-y-2.5'>
                <label
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${field.value === 'online'
                      ? 'border-[#0F382C] bg-emerald-50/40 ring-1 ring-[#0F382C]/10 shadow-xs'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                >
                  <input
                    type='radio'
                    value='online'
                    checked={field.value === 'online'}
                    onChange={() => field.onChange('online')}
                    className='sr-only'
                  />
                  <div className={`p-2 rounded-xl shrink-0 transition-colors ${
                    field.value === 'online' ? 'bg-[#0F382C] text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <CreditCard className='w-4 h-4' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <p className='text-sm font-bold text-gray-900'>Online Payment (Razorpay)</p>
                      <span className='px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider'>
                        Fast & Secure
                      </span>
                    </div>
                    <p className='text-xs text-gray-500'>UPI (GPay, PhonePe, Paytm), Cards, NetBanking</p>
                  </div>
                </label>

                {/* COD Option commented out temporarily */}
                {/* <label
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${field.value === 'cod'
                      ? 'border-[#0F382C] bg-emerald-50/40 ring-1 ring-[#0F382C]/10 shadow-xs'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                >
                  <input
                    type='radio'
                    value='cod'
                    checked={field.value === 'cod'}
                    onChange={() => field.onChange('cod')}
                    className='sr-only'
                  />
                  <div className={`p-2 rounded-xl shrink-0 transition-colors ${
                    field.value === 'cod' ? 'bg-[#0F382C] text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Banknote className='w-4 h-4' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-bold text-gray-900'>Cash on Delivery (COD)</p>
                    <p className='text-xs text-gray-500'>Pay in cash when your bouquet arrives</p>
                  </div>
                </label> */}
              </div>
            )}
          />
        </div>

        <SubmitButton
          text={
            paymentMethod === 'online'
              ? `Pay Online Now (${formatCurrency(totalAmount)})`
              : `Place Order (${formatCurrency(totalAmount)})`
          }
          isLoading={isSubmitting || isLoading}
          icon={ShieldCheck}
        />
      </form>

      {/* Custom Note Popup Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className='bg-white rounded-3xl border border-pink-100 shadow-2xl w-full max-w-md p-6 space-y-4 relative overflow-hidden'
            >
              {/* Close Button */}
              <button
                type='button'
                onClick={() => setIsNoteModalOpen(false)}
                className='absolute right-4 top-4 p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer'
              >
                <X className='w-4 h-4' />
              </button>

              <div className='flex items-center gap-3 border-b border-gray-100 pb-3'>
                <div className='w-10 h-10 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-500 shrink-0 shadow-2xs'>
                  <MessageSquare className='w-5 h-5' />
                </div>
                <div>
                  <h3 className='font-serif text-lg font-bold text-gray-900'>
                    Add Custom Note
                  </h3>
                  <p className='text-xs text-gray-500 font-medium'>
                    Greeting card message or delivery instructions
                  </p>
                </div>
              </div>

              <div className='space-y-1.5'>
                <textarea
                  value={tempNote}
                  onChange={(e) => setTempNote(e.target.value)}
                  placeholder='e.g. Happy Birthday Sarah! Wishing you all the happiness and beautiful moments. - Love, Alex'
                  rows={4}
                  maxLength={500}
                  className='w-full p-3.5 rounded-2xl border border-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-200 outline-none text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 resize-none transition-all leading-relaxed'
                />
                <div className='flex justify-between items-center text-[10px] text-gray-400 font-medium px-1'>
                  <span>Maximum 500 characters</span>
                  <span>{tempNote.length} / 500</span>
                </div>
              </div>

              <div className='flex items-center justify-end gap-2.5 pt-2'>
                <button
                  type='button'
                  onClick={() => {
                    setTempNote('');
                    setValue('customNote', '');
                    setIsNoteModalOpen(false);
                  }}
                  className='px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer'
                >
                  Clear
                </button>
                <button
                  type='button'
                  onClick={saveNoteModal}
                  className='px-5 py-2.5 rounded-xl bg-primary-500 text-white text-xs font-bold hover:bg-primary-600 shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer'
                >
                  <Check className='w-4 h-4' />
                  Save Note
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
