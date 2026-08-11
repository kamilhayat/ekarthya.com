'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight, Sparkles, X } from 'lucide-react';

export default function CartToast() {
  const pathname = usePathname();
  const cart = useCartStore((state) => state.cart);
  const lastAddedItem = useCartStore((state) => state.lastAddedItem);
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed || pathname === '/cart' || !cart || cart.length === 0) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const displayItem = lastAddedItem || cart[cart.length - 1];

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDismissed(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className='fixed bottom-6 right-6 z-40 hidden md:block group/toast'
      >
        <div className='relative'>
          {/* Close / Dismiss Cross Button */}
          <button
            type='button'
            onClick={handleDismiss}
            aria-label='Close Cart Toast'
            className='absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 shadow-md flex items-center justify-center transition-all z-50 cursor-pointer'
          >
            <X className='w-3.5 h-3.5' />
          </button>

          <Link
            href='/cart'
            className='glass-modal p-3 rounded-2xl shadow-2xl border border-primary-100/90 flex items-center gap-3 hover:scale-105 transition-all duration-300 group cursor-pointer max-w-xs'
            aria-label='View Cart Page'
          >
            <div className='flex items-center gap-3'>
              <div className='relative shrink-0'>
                {displayItem?.image ? (
                  <img
                    src={displayItem.image}
                    alt={displayItem.name}
                    className='w-12 h-12 rounded-xl object-cover border border-primary-100 shadow-sm'
                  />
                ) : (
                  <div className='w-12 h-12 rounded-xl bg-primary-400 text-white flex items-center justify-center'>
                    <ShoppingBag className='w-5 h-5' />
                  </div>
                )}
                <span className='absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary-400 text-white text-[10px] font-bold flex items-center justify-center shadow-md border-2 border-white'>
                  {totalItems}
                </span>
              </div>
              <div className='text-left min-w-0 pr-1'>
                <div className='flex items-center gap-1'>
                  <span className='text-[10px] uppercase font-bold tracking-wider text-primary-400'>
                    In Your Bag
                  </span>
                  <Sparkles className='w-3 h-3 text-secondary-500' />
                </div>
                <p className='text-xs font-bold text-gray-900 truncate max-w-35 leading-snug'>
                  {displayItem?.name}
                </p>
                <p className='text-xs font-bold text-primary-400 mt-0.5'>
                  {formatCurrency(totalAmount)}
                </p>
              </div>

              {/* Action Arrow Button */}
              <div className='p-2 rounded-xl bg-primary-400 text-white group-hover:bg-primary-500 transition-colors shadow-sm shrink-0'>
                <ArrowRight className='w-4 h-4 group-hover:translate-x-0.5 transition-transform' />
              </div>
            </div>
          </Link>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
