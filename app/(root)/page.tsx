import { getAllProducts } from '@/server/actions';
import StorefrontClient from './_client';
import HeroSection from '@/components/features/storefront/HeroSection';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bloomify | Handcrafted Floral Boutique',
  description:
    'Discover handcrafted bouquets, preserved floral arrangements, and artisanal DIY craft kits delivered to your doorstep.',
};

export default async function StorefrontPage() {
  const result = await getAllProducts({ page: 1, limit: 30 });
  const products = result?.data || [];

  return (
    <div className='space-y-16'>
      <HeroSection />
      <StorefrontClient products={products} />
    </div>
  );
}
