import { Metadata } from 'next';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'My Orders | Blossom & DIY',
  description: 'View and track your orders.',
};

export default function MyOrdersPage() {
  return (
    <div className='space-y-6'>
      <div>
        <h1 className='font-serif text-2xl sm:text-3xl font-bold text-primary-700'>
          My Orders
        </h1>
        <p className='text-sm text-gray-500 mt-1'>
          Track your order history and delivery status.
        </p>
      </div>

      <div className='rounded-3xl border border-gray-100 bg-white p-10 text-center space-y-4 shadow-sm'>
        <div className='w-16 h-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto'>
          <ShoppingBag className='w-8 h-8' />
        </div>
        <div className='space-y-2'>
          <h2 className='font-serif text-xl font-bold text-gray-900'>
            Orders page coming soon
          </h2>
          <p className='text-sm text-gray-500 max-w-md mx-auto'>
            Your order was placed successfully. This page will show your full order history soon.
          </p>
        </div>
        <Link
          href='/'
          className='inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition-colors'
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
