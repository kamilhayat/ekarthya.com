import { getAllProducts } from '@/server/actions';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Collection | Ekarthya Handmade & DIY Crafts',
  description:
    'Explore our complete collection of handcrafted bouquets, preserved floral cloches, and artisanal DIY craft kits.',
  alternates: {
    canonical: 'https://ekarthya.com/products',
  },
};

export default async function ProductsPage() {
  const result = await getAllProducts({ page: 1, limit: 50 });
  const products = result?.data || [];

  return (
    <div className=''>
      <ProductShowcase products={products} />
    </div>
  );
}
