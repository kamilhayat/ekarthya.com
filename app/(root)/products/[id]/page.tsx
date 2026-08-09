import { Metadata } from 'next';
import ProductDetailClient from './_client';

export const metadata: Metadata = {
  title: 'Product Details | Bloomify',
  description: 'Explore product details, personalize your bouquet, and add to cart.',
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailClient productId={id} />;
}
