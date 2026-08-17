import { getAllProducts } from '@/server/actions';
import ProductShowcase from '@/components/features/storefront/ProductShowcase';
import StorefrontPagination from '@/components/misc/StorefrontPagination';
import { Metadata } from 'next';
import { Sparkles, Layers, Search } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 300; // 5-minute safety revalidation + instant on-demand admin purge

export const metadata: Metadata = {
  title: 'Collection | Ekarthya Handmade & DIY Crafts',
  description:
    'Explore our complete collection of handcrafted bouquets, preserved floral cloches, and artisanal DIY craft kits.',
  keywords: [
    'Floral Collection',
    'Handmade Products India',
    'Buy Flower Bouquets Online',
    'Preserved Flower Art',
    'DIY Craft Kits',
  ],
  alternates: {
    canonical: 'https://ekarthya.com/products',
  },
};

interface ProductsPageProps {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}

const PRODUCTS_PER_PAGE = 24;

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const searchQuery = params.search?.trim() || '';
  const categoryFilter = params.category?.trim() || '';
  const currentPage = Math.max(1, parseInt(params.page || '1', 10) || 1);

  const result = await getAllProducts({
    page: currentPage,
    limit: PRODUCTS_PER_PAGE,
    search: searchQuery || undefined,
    category: categoryFilter || undefined,
    isActive: true,
  });

  const products = result?.data || [];
  const totalCount = result?.totalCount ?? products.length;
  const totalPages = result?.totalPages ?? (Math.ceil(totalCount / PRODUCTS_PER_PAGE) || 1);

  const pageTitle = searchQuery
    ? `Results for "${searchQuery}"`
    : categoryFilter
      ? 'Category Products'
      : 'All Products';

  return (
    <div className='bg-stone-50/40 min-h-screen'>
      <div className='relative bg-linear-to-b from-primary-50/60 via-stone-50/40 to-white border-b border-primary-100/70 overflow-hidden'>
        <div
          className='absolute inset-0 pointer-events-none opacity-[0.04]'
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #d4a0b0 1px, transparent 0)`,
            backgroundSize: '28px 28px',
          }}
        />
        <div className='max-container padding-container-sm relative z-10 space-y-4'>
          <div className='flex items-center gap-2 text-xs font-semibold text-gray-500'>
            <Link href='/' className='hover:text-primary-600 transition-colors'>
              Home
            </Link>
            <span>/</span>
            <span className='text-primary-600 font-bold'>Products</span>
            {searchQuery && (
              <>
                <span>/</span>
                <span className='text-primary-600 font-bold truncate max-w-50'>
                  Search
                </span>
              </>
            )}
          </div>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-5 bg-white/80 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-primary-100 shadow-xl'>
            <div className='space-y-3 max-w-xl text-left'>
              <div className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-extrabold uppercase tracking-widest shadow-2xs'>
                {searchQuery ? (
                  <>
                    <Search className='w-3.5 h-3.5 text-secondary-500' />
                    Search Results
                  </>
                ) : (
                  <>
                    <Sparkles className='w-3.5 h-3.5 text-secondary-500' />
                    Ekarthya Collection
                  </>
                )}
              </div>

              <h1 className='font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight'>
                {pageTitle}
              </h1>

              <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
                {searchQuery
                  ? `Showing products matching "${searchQuery}" across titles, descriptions, SKUs, and categories.`
                  : 'Discover handpicked fresh blooms, preserved floral cloches, and handmade DIY craft kits — crafted with love.'}
              </p>

              <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200/80 text-xs font-mono font-bold text-gray-700'>
                <Layers className='w-3.5 h-3.5 text-primary-500' />
                {totalCount} {totalCount === 1 ? 'Product' : 'Products'}
                {totalPages > 1 && ` · Page ${currentPage} of ${totalPages}`}
              </span>

              {searchQuery && (
                <Link
                  href='/products'
                  className='inline-flex text-xs font-bold text-primary-600 hover:text-primary-700 underline underline-offset-2 ml-2'
                >
                  Clear search
                </Link>
              )}
            </div>

            <div className='hidden sm:flex flex-col gap-2 shrink-0'>
              {['Handcrafted', 'Premium Quality', 'Fast Delivery', 'Easy Returns'].map(
                (tag) => (
                  <span
                    key={tag}
                    className='px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest text-center'
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <ProductShowcase products={products} />

      {/* Pagination Controls */}
      <StorefrontPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        limit={PRODUCTS_PER_PAGE}
        search={searchQuery}
        category={categoryFilter}
        baseUrl='/products'
      />
    </div>
  );
}
