import { getCategoryById, getAllCategories, getAllProducts } from '@/server/actions';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Flower2 } from 'lucide-react';

interface SingleCategoryPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SingleCategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const category = await getCategoryById(id);
    if (!category) return { title: 'Category Not Found | Ekarthya' };

    return {
      title: `${category.name} | Ekarthya Handmade Crafts`,
      description: category.description || `Browse handcrafted products in ${category.name}.`,
    };
  } catch {
    return { title: 'Category | Ekarthya' };
  }
}

export default async function SingleCategoryPage({ params }: SingleCategoryPageProps) {
  const { id } = await params;

  let category = null;
  try {
    category = await getCategoryById(id);
  } catch {
    notFound();
  }

  if (!category) {
    notFound();
  }

  const productsRes = await getAllProducts({ limit: 50, category: id });
  const products = productsRes?.data || [];

  return (
    <div className='space-y-8 py-8'>
      {/* Category Header */}
      <div className='max-container padding-container-sm'>
        <Link
          href='/categories'
          className='inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-500 transition-colors mb-4'
        >
          <ArrowLeft className='w-4 h-4' /> Back to All Categories
        </Link>

        <div className='p-8 sm:p-10 rounded-3xl bg-white border border-primary-100 shadow-2xs space-y-3 text-left relative overflow-hidden'>
          <div className='w-12 h-12 rounded-2xl bg-primary-50 text-primary-500 border border-primary-100 flex items-center justify-center shadow-2xs'>
            <Flower2 className='w-6 h-6' />
          </div>
          <h1 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900'>
            {category.name}
          </h1>
          {category.description && (
            <p className='text-xs sm:text-sm text-gray-500 font-medium max-w-2xl leading-relaxed'>
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Filtered Products Grid */}
      <ProductShowcase products={products} />
    </div>
  );
}
