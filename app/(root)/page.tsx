import { getAllProducts, getFeaturedReviews, getAllCategories } from '@/server/actions';
import Image from 'next/image';
import HeroSection from '@/components/features/storefront/HeroSection';
import CategoryShowcase from '@/components/features/storefront/CategoryShowcase';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import StoreFeaturesRibbon from '@/components/features/storefront/StoreFeaturesRibbon';
import CustomerReviews from '@/components/features/storefront/CustomerReviews';
import InstagramGallery from '@/components/features/storefront/InstagramGallery';
import { Metadata } from 'next';

export const revalidate = 300; // 5-minute safety revalidation + instant on-demand admin purge

export const metadata: Metadata = {
  title: 'Ekarthya | Handmade & DIY Crafts | Aesthetic Flower Bouquets',
  description:
    'Discover Ekarthya: Premium handcrafted floral bouquets, preserved botanical art, and artisanal handmade DIY craft kits.',
  keywords: [
    'Ekarthya',
    'Flower Bouquets',
    'Handmade DIY Kits',
    'Preserved Flowers',
    'Floral Cloches',
    'Craft Kits India',
    'Handcrafted Gifts',
    'Botanical Gifts',
  ],
  alternates: {
    canonical: 'https://www.ekarthya.com',
  },
  openGraph: {
    title: 'Ekarthya | Handmade & DIY Crafts',
    description:
      'Discover Ekarthya: Premium handcrafted floral bouquets, preserved botanical art, and artisanal handmade DIY craft kits.',
    url: 'https://www.ekarthya.com',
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
  const [result, reviewsResult, categoriesResult] = await Promise.all([
    getAllProducts({ page: 1, limit: 30, isActive: true }),
    getFeaturedReviews(3),
    getAllCategories({ limit: 100, isActive: true }),
  ]);
  const products = result?.data || [];
  const totalProductsCount = result?.totalCount || products.length;
  const categories = categoriesResult?.data || [];
  const featuredReviews = (reviewsResult?.data || []).map((review: any) => ({
    id: review.id,
    author: review.author,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
    productTitle: review.product?.title,
  }));

  return (
    <>
      <HeroSection />
      <CategoryShowcase categories={categories} />
      <ProductShowcase
        products={products}
        showHeader={true}
        totalProductsCount={totalProductsCount}
      />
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
      <InstagramGallery products={products} />
      <CustomerReviews reviews={featuredReviews} />
    </>
  );
}
