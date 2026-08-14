'use client';

import { useState } from 'react';
import { ProductRecord } from '@/hooks/useProducts';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Product } from '@/types';
import Link from 'next/link';
import {
  Heart,
  ShoppingBag,
  Check,
  Flame,
  Sparkles,
  Tag,
  ArrowRight,
  Flower2,
} from 'lucide-react';

interface CategoryProductsGridProps {
  products: ProductRecord[];
  categoryName: string;
}

function CategoryProductCard({
  rec,
  categoryName,
}: {
  rec: ProductRecord;
  categoryName: string;
}) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const { isAuthenticated } = useCurrentUser();
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isLiked = wishlistItems.some((item: any) => item._id === rec._id);

  const mainImage =
    rec.images && rec.images.length > 0
      ? rec.images[0]
      : 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

  const secondImage = rec.images && rec.images.length > 1 ? rec.images[1] : null;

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
      category: categoryName,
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
    <div
      className='group relative bg-white rounded-3xl overflow-hidden border border-gray-100 p-3 hover:border-primary-200 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full cursor-pointer'
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Whole Card Clickable Link */}
      <Link
        href={`/products/${rec.slug}`}
        className='absolute inset-0 z-10'
        aria-label={`View ${rec.title}`}
      />

      <div className='relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-stone-50 shrink-0'>
        <img
          src={mainImage}
          alt={rec.title}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${hovered && secondImage ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
            }`}
        />
        {secondImage && (
          <img
            src={secondImage}
            alt={`${rec.title} – alternate view`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
          />
        )}

        <div className='absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent pointer-events-none' />
        
        <div className='absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-20 pointer-events-none'>
          {isBestseller && (
            <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-900/80 backdrop-blur-sm text-white text-[9px] font-extrabold uppercase tracking-widest shadow-sm'>
              <Flame className='w-2.5 h-2.5 text-amber-400' />
              Hot
            </span>
          )}
          {discountPct > 0 && (
            <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-500 text-white text-[9px] font-extrabold shadow-sm'>
              <Tag className='w-2.5 h-2.5' />
              -{discountPct}%
            </span>
          )}
        </div>

        <button
          type='button'
          onClick={handleWishlistToggle}
          aria-label='Save to Wishlist'
          className='absolute top-2.5 right-2.5 z-30 w-8.5 h-8.5 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer'
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isLiked ? 'fill-primary-500 text-primary-500' : 'text-gray-400 hover:text-primary-400'
              }`}
          />
        </button>

        <div
          className='absolute bottom-0 left-0 right-0 py-2.5 flex items-center justify-center gap-1.5 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-gray-800 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-20 pointer-events-none'
        >
          View Details
          <ArrowRight className='w-3 h-3 text-primary-500' />
        </div>
      </div>

      <div className='pt-3 space-y-2.5 flex-1 flex flex-col justify-between relative z-20'>
        <div className='space-y-1 min-w-0 pointer-events-none'>
          <span className='text-[10px] font-bold uppercase tracking-wider text-primary-400 block truncate'>
            {categoryName}
          </span>

          <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900 line-clamp-1 leading-snug group-hover:text-primary-600 transition-colors'>
            {rec.title}
          </h3>
        </div>

        <div className='pt-2 flex items-center justify-between gap-2 border-t border-gray-100/80'>
          <div className='flex items-baseline gap-1.5 pointer-events-none'>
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
            className={`relative z-30 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 shadow-2xs ${added
              ? 'bg-emerald-500 text-white'
              : 'bg-primary-50 text-primary-500 hover:bg-primary-500 hover:text-white border border-primary-100 hover:border-primary-500 hover:scale-[1.02] active:scale-[0.98]'
              }`}
          >
            {added ? (
              <>
                <Check className='w-3.5 h-3.5' />
                Added!
              </>
            ) : (
              <>
                <ShoppingBag className='w-3.5 h-3.5' />
                {rec.stock <= 0 ? 'Out of Stock' : 'Add'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CategoryProductsGrid({
  products,
  categoryName,
}: CategoryProductsGridProps) {
  return (
    <section className='max-container padding-container-sm'>
      <div className='flex items-center justify-between mb-4'>
        <div className='flex items-center gap-2.5'>
          <div className='w-7 h-7 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center'>
            <Sparkles className='w-3.5 h-3.5 text-primary-500' />
          </div>
          <div>
            <h2 className='font-serif text-base font-bold text-gray-900 leading-none'>
              {categoryName}
            </h2>
            <p className='text-[10px] text-gray-400 font-semibold mt-0.5'>
              {products.length} {products.length === 1 ? 'item' : 'items'} available
            </p>
          </div>
        </div>
      </div>
      {products.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-primary-100/80 shadow-xs space-y-4'>
          <div className='w-16 h-16 rounded-3xl bg-primary-50 border border-primary-100 flex items-center justify-center'>
            <Flower2 className='w-7 h-7 text-primary-300 animate-pulse' />
          </div>
          <div className='space-y-1'>
            <h3 className='font-serif text-lg font-bold text-gray-800'>Nothing here yet</h3>
            <p className='text-xs text-gray-400 font-medium max-w-xs'>
              No items are listed under <span className='text-primary-500 font-bold'>{categoryName}</span> right now. New arrivals coming soon!
            </p>
          </div>
          <Link
            href='/products'
            className='inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-xl bg-primary-500 text-white text-xs font-bold hover:bg-primary-600 transition-colors'
          >
            Browse All Products <ArrowRight className='w-3.5 h-3.5' />
          </Link>
        </div>
      ) : (
        <div className='grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
          {products.map((rec) => (
            <CategoryProductCard key={rec._id} rec={rec} categoryName={categoryName} />
          ))}
        </div>
      )}
    </section>
  );
}
