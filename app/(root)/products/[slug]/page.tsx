import ProductDetailClient from '@/components/features/productsinglepage/ProductDetails';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Product Details | Ekarthya Handmade & DIY Crafts',
  description:
    'Explore product details, personalize your bouquet, and add to cart.',
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient productSlug={slug} />;
}
