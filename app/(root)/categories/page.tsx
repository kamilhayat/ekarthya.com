import { getAllCategories } from '@/server/actions';
import CategoryShowcase from '@/components/features/storefront/CategoryShowcase';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Categories | Ekarthya Handmade & DIY Crafts',
  description:
    'Explore all product categories of handcrafted bouquets, preserved floral cloches, and artisanal DIY craft kits.',
  keywords: [
    'Floral Categories',
    'Handmade Craft Categories',
    'Fresh Flower Types',
    'DIY Kit Collections',
  ],
  alternates: {
    canonical: 'https://ekarthya.com/categories',
  },
};

export default async function CategoriesPage() {
  const categoriesRes = await getAllCategories({ limit: 50 });
  const categories = categoriesRes?.data || [];

  return (
    <div className=''>
      <CategoryShowcase categories={categories} />
    </div>
  );
}
