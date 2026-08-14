'use client';

import { useProducts } from '@/hooks/useProducts';
import Link from 'next/link';
import { Flame, Loader2, ShoppingBag, Check, Heart, Eye } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface RelatedProductsProps {
    currentProductId: string;
    category: string;
    limit?: number;
}

export default function RelatedProducts({
    currentProductId,
    category,
    limit = 3,
}: RelatedProductsProps) {
    const { data: productsData, isLoading } = useProducts({
        page: 1,
        limit: 10,
    });

    if (isLoading) {
        return (
            <div className='py-12 flex justify-center'>
                <Loader2 className='w-8 h-8 text-primary-600 animate-spin' />
            </div>
        );
    }

    const allProducts = productsData?.data || [];

    // Filter products by category and exclude current product
    const relatedProducts = allProducts
        .filter((product) => {
            const productCategory =
                typeof product.category === 'object'
                    ? product.category?.slug
                    : product.category;
            const currentCategory = category;

            return (
                productCategory === currentCategory &&
                product._id !== currentProductId
            );
        })
        .slice(0, limit);

    // If no related products found with same category, show featured products instead
    if (relatedProducts.length === 0) {
        return null;
    }

    return (
        <div className='space-y-6'>
            <div>
                <h2 className='font-serif text-3xl font-bold text-gray-900 mb-2'>
                    You Might Also Like
                </h2>
                <p className='text-gray-600 text-sm'>
                    Curated products from {category} collection
                </p>
            </div>

            <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6 pt-2'>
                {relatedProducts.map((product) => {
                    const mainImage =
                        product.images && product.images.length > 0
                            ? product.images[0]
                            : 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=500&q=60';

                    const hasDiscount = product.mrpPrice && product.mrpPrice > product.price;
                    const discountPct = hasDiscount
                        ? Math.round(
                            ((product.mrpPrice - product.price) / product.mrpPrice) * 100
                        )
                        : 0;

                    const isBestseller = product.isBestSeller || product.isFeatured;

                    return (
                        <div key={product._id} className='group relative rounded-3xl bg-white border border-gray-100 p-3 hover:border-primary-200 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full overflow-hidden'>
                            <div className='relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-gray-50 shrink-0'>
                                <img
                                    src={mainImage}
                                    alt={product.title}
                                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out'
                                />

                                <div className='absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10'>
                                    {isBestseller && (
                                        <span className='px-2.5 py-1 rounded-full bg-gray-900/80 backdrop-blur-md text-white text-[10px] font-bold tracking-wide uppercase flex items-center gap-1 shadow-xs'>
                                            <Flame className='w-3 h-3 text-secondary-500' /> Hot
                                        </span>
                                    )}
                                    {discountPct > 0 && (
                                        <span className='px-2 py-0.5 rounded-full bg-primary-500 text-white text-[10px] font-extrabold shadow-xs'>
                                            -{discountPct}%
                                        </span>
                                    )}
                                </div>

                                <button
                                    type='button'
                                    aria-label='Save to Wishlist'
                                    className='absolute top-2.5 right-2.5 w-8.5 h-8.5 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer z-20'
                                >
                                    <Heart className='w-4 h-4 text-gray-400 hover:text-primary-500' />
                                </button>

                                <Link
                                    href={`/products/${product.slug}`}
                                    className='absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10'
                                >
                                    <span className='px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-xs font-bold text-gray-900 shadow-md flex items-center gap-1.5 hover:bg-white transition-all'>
                                        <Eye className='w-3.5 h-3.5 text-primary-500' /> Quick View
                                    </span>
                                </Link>
                            </div>

                            <div className='pt-3 space-y-2.5 flex-1 flex flex-col justify-between'>
                                <div className='space-y-1 min-w-0'>
                                    <span className='text-[10px] font-bold uppercase tracking-wider text-primary-400 block truncate'>
                                        {typeof product.category === 'object' ? product.category?.name : product.category || 'Botanical'}
                                    </span>

                                    <Link href={`/products/${product.slug}`} className='block group-hover:text-primary-600 transition-colors'>
                                        <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900 line-clamp-1 leading-snug'>
                                            {product.title}
                                        </h3>
                                    </Link>
                                </div>

                                <div className='pt-2 flex items-center justify-between gap-2 border-t border-gray-100/80'>
                                    <div className='flex items-baseline gap-1.5'>
                                        <span className='font-serif text-base font-bold text-gray-900'>
                                            {formatCurrency(product.price)}
                                        </span>
                                        {hasDiscount && (
                                            <span className='text-xs text-gray-400 line-through font-medium'>
                                                {formatCurrency(product.mrpPrice!)}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type='button'
                                        className='px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-2xs bg-primary-50 text-primary-500 hover:bg-primary-500 hover:text-white border border-primary-100 hover:border-primary-500 hover:scale-[1.02] active:scale-[0.98]'
                                    >
                                        <ShoppingBag className='w-3.5 h-3.5' />
                                        <span>Add</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
