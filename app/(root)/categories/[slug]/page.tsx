import { getCategoryById, getAllProducts, getAllCategories } from '@/server/actions';
import CategoryProductsGrid from './CategoryProductsGrid';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Package, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

interface SingleCategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: SingleCategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await getCategoryById(slug);
    if (!category) return { title: 'Category Not Found | Ekarthya' };

    return {
      title: `${category.name} | Ekarthya`,
      description: category.description || `Explore our exclusive ${category.name} collection at Ekarthya.`,
      keywords: [
        category.name,
        `Buy ${category.name}`,
        `${category.name} Ekarthya`,
        'Handmade Floral',
        'Craft Kits India',
      ],
      alternates: {
        canonical: `https://ekarthya.com/categories/${slug}`,
      },
    };
  } catch {
    return { title: 'Category | Ekarthya' };
  }
}

export default async function SingleCategoryPage({ params }: SingleCategoryPageProps) {
  const { slug } = await params;

  const category = await getCategoryById(slug);
  if (!category) {
    notFound();
  }

  const [productsRes, allCategoriesRes] = await Promise.all([
    getAllProducts({ limit: 50, category: category._id }),
    getAllCategories({ limit: 20 }),
  ]);

  const products = productsRes?.data || [];
  const allCategories = allCategoriesRes?.data || [];

  return (
    <div className='bg-stone-50/40 min-h-screen'>
      <div className='relative bg-linear-to-b from-primary-50/60 via-stone-50/40 to-white border-b border-primary-100/70 overflow-hidden'>
        {category.image && (
          <div className='absolute inset-0 z-0 opacity-15 pointer-events-none'>
            <img
              src={category.image}
              alt={category.name}
              className='w-full h-full object-cover blur-md'
            />
            <div className='absolute inset-0 bg-linear-to-t from-white via-white/80 to-transparent' />
          </div>
        )}

        <div className='max-container padding-container-sm relative z-10 space-y-4'>
          <div className='flex items-center gap-2 text-xs font-semibold text-gray-500'>
            <Link href='/' className='hover:text-primary-600 transition-colors'>
              Home
            </Link>
            <span>/</span>
            <Link href='/categories' className='hover:text-primary-600 transition-colors'>
              Categories
            </Link>
            <span>/</span>
            <span className='text-primary-600 font-bold truncate max-w-45 sm:max-w-none'>
              {category.name}
            </span>
          </div>
          <div className='flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/80 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-primary-100 shadow-xl'>
            <div className='space-y-3 max-w-xl text-left'>
              <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-extrabold uppercase tracking-widest shadow-2xs'>
                <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Ekarthya Collection
              </div>
              <h1 className='font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight'>
                {category.name}
              </h1>

              {category.description && (
                <p className='text-xs sm:text-sm text-gray-600 font-medium leading-relaxed'>
                  {category.description}
                </p>
              )}

              <div className='pt-1 flex items-center gap-4 text-xs font-bold text-gray-500'>
                <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200/80 font-mono text-gray-700'>
                  <Package className='w-3.5 h-3.5 text-primary-500' />
                  {products.length} {products.length === 1 ? 'Product' : 'Products'}
                </span>
              </div>
            </div>

            {category.image && (
              <div className='w-full md:w-56 h-40 md:h-44 rounded-2xl overflow-hidden border-2 border-primary-100 shadow-md shrink-0 self-center'>
                <img
                  src={category.image}
                  alt={category.name}
                  className='w-full h-full object-cover hover:scale-105 transition-transform duration-500'
                />
              </div>
            )}
          </div>
        </div>
      </div>
      {allCategories.length > 0 && (
        <div className='max-container padding-container-sm'>
          <div className='bg-white rounded-3xl border border-gray-100 p-4 shadow-2xs space-y-2'>
            <span className='text-[10px] font-bold uppercase tracking-wider text-gray-400 block text-left px-1'>
              Explore Other Categories
            </span>
            <div className='flex items-center gap-2 overflow-x-auto pb-1 pt-1'>
              {allCategories.map((cat) => {
                const isActive = cat._id === category._id || cat.slug === category.slug;
                return (
                  <Link
                    key={cat._id}
                    href={`/categories/${cat.slug || cat._id}`}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all duration-300 shrink-0 flex items-center gap-2 ${isActive
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                      : 'bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-600 border border-gray-100'
                      }`}
                  >
                    <span>{cat.name}</span>
                    {!isActive && <ArrowRight className='w-3 h-3 opacity-70' />}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <CategoryProductsGrid products={products} categoryName={category.name} />
    </div>
  );
}
