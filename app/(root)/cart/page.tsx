import { Metadata } from 'next';
import CartView from '@/components/features/cart/CartView';

export const metadata: Metadata = {
  title: 'Your Shopping Bag | Ekarthya',
  description:
    'Review your handcrafted flower bouquet order and complete your checkout.',
  keywords: ['Ekarthya Cart', 'Shopping Bag', 'Checkout', 'Floral Orders'],
  alternates: {
    canonical: 'https://ekarthya.com/cart',
  },
};

export default function CartPage() {
  return <CartView />;
}
