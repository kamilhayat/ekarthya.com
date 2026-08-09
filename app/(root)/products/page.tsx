import { getAllProducts } from '@/server/actions/product.action';
import { getAllCategories } from '@/server/actions/category.action';
import ProductsClient from './_client';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Collection | Bloomify Botanical Boutique',
  description:
    'Explore our complete collection of handcrafted bouquets, preserved floral arrangements, and artisanal DIY craft kits.',
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;
  const categoryParam = typeof resolvedParams.category === 'string' ? resolvedParams.category : undefined;
  const searchParam = typeof resolvedParams.search === 'string' ? resolvedParams.search : undefined;
  const sortParam = typeof resolvedParams.sort === 'string' ? resolvedParams.sort : undefined;

  const [productsRes, categoriesRes] = await Promise.all([
    getAllProducts({
      limit: 50,
      category: categoryParam,
      search: searchParam,
      sort: sortParam,
    }),
    getAllCategories({ limit: 50 }),
  ]);

  const products = productsRes?.data || [];
  const categories = categoriesRes?.data || [];

  return (
    <div className='bg-[#FAF7F2] min-h-screen py-8 px-4 sm:px-6 lg:px-8'>
      <ProductsClient
        initialProducts={products}
        categories={categories}
        currentCategory={categoryParam}
        currentSearch={searchParam}
        currentSort={sortParam}
      />
    </div>
  );
}
