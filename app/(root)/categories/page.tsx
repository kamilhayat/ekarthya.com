import { getAllCategories, getAllProducts } from '@/server/actions';
import CategoryShowcase from '@/components/features/storefront/CategoryShowcase';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Categories | Ekarthya Handmade & DIY Crafts',
  description:
    'Explore all product categories of handcrafted bouquets, preserved floral cloches, and artisanal DIY craft kits.',
  alternates: {
    canonical: 'https://ekarthya.com/categories',
  },
};

export default async function CategoriesPage() {
  const [categoriesRes, productsRes] = await Promise.all([
    getAllCategories({ limit: 50 }),
    getAllProducts({ limit: 50 }),
  ]);

  const products = productsRes?.data || [];

  return (
    <div className=''>
      <CategoryShowcase />
      <ProductShowcase products={products} />
    </div>
  );
}
