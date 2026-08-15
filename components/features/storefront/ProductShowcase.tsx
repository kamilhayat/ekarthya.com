'use client';

import { useState } from 'react';
import { Sparkles, Flower2, Layers, Truck, HeartHandshake, ShieldCheck, ShoppingBag, Check, Flame, Heart, Eye, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ProductRecord } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Product } from '@/types';

interface ProductShowcaseProps {
  products: ProductRecord[];
  showHeader?: boolean;
  totalProductsCount?: number;
}

function ProductCardItem({ rec }: { rec: ProductRecord }) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const { isAuthenticated } = useCurrentUser();
  const [added, setAdded] = useState(false);

  const isLiked = wishlistItems.some((item: any) => item._id === rec._id);

  const catName =
    typeof rec.category === 'object' ? rec.category?.name : 'Botanical';

  const mainImage =
    rec.images && rec.images.length > 0
      ? rec.images[0]
      : 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

  const hasDiscount = rec.mrpPrice && rec.mrpPrice > rec.price;
  const discountPct = hasDiscount
    ? Math.round(((rec.mrpPrice! - rec.price) / rec.mrpPrice!) * 100)
    : 0;

  const isBestseller = rec.isBestSeller || rec.isFeatured;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const uiProduct: Product = {
      id: rec._id,
      name: rec.title,
      category: catName,
      price: rec.price,
      originalPrice: hasDiscount ? rec.mrpPrice : undefined,
      rating: rec.avgRating ?? 0,
      reviewsCount: rec.reviewsCount ?? 0,
      isBestseller,
      image: mainImage,
      description: rec.description || 'Handcrafted luxury floral arrangement.',
      ribbonOptions: ['Crimson Red', 'Blush Pink', 'Gold Satin', 'Pure White'],
      includesCard: true,
      stock: rec.stock,
    };

    addToCart(uiProduct, 'Blush Pink', '');
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      window.location.href = '/sign-in';
      return;
    }

    toggleWishlistMutation.mutate(rec._id);
  };

  return (
    <div className='group relative rounded-3xl bg-white border border-gray-100 p-3 hover:border-primary-200 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full overflow-hidden'>
      <div className='relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-gray-50 shrink-0'>
        <img
          src={mainImage}
          alt={rec.title}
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
          onClick={handleWishlistToggle}
          aria-label='Save to Wishlist'
          className='absolute top-2.5 right-2.5 w-8.5 h-8.5 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer z-20'
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isLiked
              ? 'fill-primary-500 text-primary-500'
              : 'text-gray-400 hover:text-primary-500'
              }`}
          />
        </button>

        <Link
          href={`/products/${rec.slug}`}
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
            {catName}
          </span>

          <Link href={`/products/${rec.slug}`} className='block group-hover:text-primary-600 transition-colors'>
            <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900 line-clamp-1 leading-snug'>
              {rec.title}
            </h3>
          </Link>
        </div>

        {/* Minimal Price & Add to Cart Button */}
        <div className='pt-2 flex items-center justify-between gap-2 border-t border-gray-100/80'>
          <div className='flex items-baseline gap-1.5'>
            <span className='font-serif text-base font-bold text-gray-900'>
              {formatCurrency(rec.price)}
            </span>
            {hasDiscount && (
              <span className='text-xs text-gray-400 line-through font-medium'>
                {formatCurrency(rec.mrpPrice!)}
              </span>
            )}
          </div>

          <button
            type='button'
            onClick={handleAddToCart}
            disabled={rec.stock <= 0}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed ${added
              ? 'bg-emerald-500 text-white shadow-emerald-200'
              : 'bg-primary-50 text-primary-500 hover:bg-primary-500 hover:text-white border border-primary-100 hover:border-primary-500 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            title='Add to Cart'
          >
            {added ? (
              <>
                <Check className='w-3.5 h-3.5' />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className='w-3.5 h-3.5' />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductShowcase({
  products,
  showHeader = false,
  totalProductsCount = 0,
}: ProductShowcaseProps) {
  const showViewAllButton = totalProductsCount > products.length || products.length >= 30;

  return (
    <div className=''>
      <section
        id='catalog'
        className='max-container padding-container-sm'
      >
        {showHeader && (
          <div className='flex flex-col items-center justify-center text-center gap-3 max-w-3xl mx-auto mb-8'>
            <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
              <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Ekarthya Exclusive Collection
            </span>
            <h2 className='font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight'>
              Artisanal Blooms & <span className='text-primary-500 italic'>DIY Kits</span>
            </h2>
            <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed max-w-xl mx-auto'>
              Discover handpicked fresh blooms, preserved floral cloches, and handmade DIY craft kits.
            </p>
          </div>
        )}

        {/* 4-Column Products Grid */}
        {products.length === 0 ? (
          <div className='text-center py-16 bg-white rounded-3xl border border-primary-100 p-8 space-y-3 shadow-sm max-w-md mx-auto'>
            <div className='w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 text-primary-400 flex items-center justify-center mx-auto shadow-2xs'>
              <Flower2 className='w-6 h-6 animate-pulse' />
            </div>
            <h3 className='font-serif text-xl font-bold text-gray-900'>No Products Found</h3>
            <p className='text-xs text-gray-500 font-medium'>
              No products available currently. Check back soon for new arrivals!
            </p>
          </div>
        ) : (
          <>
            <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6 pt-2'>
              {products.map((rec) => (
                <ProductCardItem key={rec._id} rec={rec} />
              ))}
            </div>

            {showViewAllButton && (
              <div className='flex flex-col sm:flex-row items-center justify-center gap-3 pt-10 sm:pt-12'>
                <Link
                  href='/products'
                  className='inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gray-900 text-white hover:bg-primary-600 font-bold text-xs sm:text-sm tracking-wide uppercase shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group'
                >
                  <span>
                    Explore Full Collection
                    {totalProductsCount > 0 ? ` (${totalProductsCount}+ items)` : ''}
                  </span>
                  <ArrowRight className='w-4 h-4 text-primary-300 group-hover:translate-x-1 group-hover:text-white transition-all' />
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
