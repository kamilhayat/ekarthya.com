import { getAllProducts } from '@/server/actions';
import Image from 'next/image';
import HeroSection from '@/components/features/storefront/HeroSection';
import CategoryShowcase from '@/components/features/storefront/CategoryShowcase';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import StoreFeaturesRibbon from '@/components/features/storefront/StoreFeaturesRibbon';
import CustomerReviews from '@/components/features/storefront/CustomerReviews';
import InstagramGallery from '@/components/features/storefront/InstagramGallery';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ekarthya | Handmade & DIY Crafts | Aesthetic Flower Bouquets',
  description:
    'Discover Ekarthya: Premium handcrafted floral bouquets, preserved botanical art, and artisanal handmade DIY craft kits.',
  alternates: {
    canonical: 'https://ekarthya.com',
  },
  openGraph: {
    title: 'Ekarthya | Handmade & DIY Crafts',
    description:
      'Discover Ekarthya: Premium handcrafted floral bouquets, preserved botanical art, and artisanal handmade DIY craft kits.',
    url: 'https://ekarthya.com',
    siteName: 'Ekarthya',
    images: [
      {
        url: '/banner.png',
        width: 1200,
        height: 630,
        alt: 'Ekarthya Handmade & DIY Crafts Banner',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
};

export default async function StorefrontPage() {
  const result = await getAllProducts({ page: 1, limit: 30 });
  const products = result?.data || [];

  return (
    <>
      <HeroSection />
      <CategoryShowcase />
      <ProductShowcase products={products} showHeader={true} />
      <StoreFeaturesRibbon />
      <section className='w-full overflow-hidden'>
        <Image
          src='/banner-01.png'
          alt='Ekarthya - Made With Love, Just For You'
          width={1920}
          height={300}
          className='object-contain'
          priority
        />
      </section>
      <InstagramGallery />
      <CustomerReviews />
    </>
  );
}
