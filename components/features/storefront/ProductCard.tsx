'use client';

import { ProductRecord } from '@/hooks/useProducts';
import { formatCurrency } from '@/lib/utils';
import { ShoppingBag, Check, Flame, Sparkles, Heart, Eye } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import { useSession } from 'next-auth/react';
import { Product } from '@/types';

interface ProductCardProps {
  rec: ProductRecord;
}

export default function ProductCard({ rec }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const { data: session } = useSession();
  const [added, setAdded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const isLiked = wishlistItems.some((item: any) => item._id === rec._id);

  const catName =
    typeof rec.category === 'object' ? rec.category?.name : 'Botanical';

  const images =
    rec.images && rec.images.length > 0
      ? rec.images
      : ['https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80'];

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
      rating: 4.9,
      reviewsCount: 24,
      isBestseller,
      image: images[activeImageIndex] || images[0],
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

    if (!session) {
      window.location.href = '/sign-in';
      return;
    }

    toggleWishlistMutation.mutate(rec._id);
  };

  return (
    <div className='group relative rounded-3xl bg-white border border-pink-100/70 p-3 sm:p-3.5 shadow-xs hover:shadow-xl hover:border-pink-200 transition-all duration-300 flex flex-col justify-between h-full overflow-hidden'>
      {/* Top Image Showcase (Compact Sleek Height) */}
      <div className='relative w-full h-44 sm:h-48 rounded-xl overflow-hidden bg-stone-100 shrink-0'>
        <img
          src={images[activeImageIndex] || images[0]}
          alt={rec.title}
          className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out'
        />

        {/* Soft Glass Overlay Gradient on Hover */}
        <div className='absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none' />

        {/* Top Badges */}
        <div className='absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10'>
          {isBestseller && (
            <span className='px-2.5 py-1 rounded-full bg-[#0F382C]/90 backdrop-blur-md text-white text-[10px] font-extrabold tracking-wide uppercase flex items-center gap-1 shadow-sm border border-white/10'>
              <Flame className='w-3 h-3 text-[#D4AF37]' /> Bestseller
            </span>
          )}
          {rec.isFeatured && (
            <span className='px-2.5 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-white text-[10px] font-extrabold tracking-wide uppercase flex items-center gap-1 shadow-sm border border-white/10'>
              <Sparkles className='w-3 h-3 text-white' /> Featured
            </span>
          )}
          {discountPct > 0 && (
            <span className='px-2.5 py-1 rounded-full bg-[#D9777F] backdrop-blur-md text-white text-[10px] font-extrabold tracking-wide shadow-sm'>
              -{discountPct}% OFF
            </span>
          )}
        </div>

        {/* Top Right Floating Wishlist Heart */}
        <button
          type='button'
          onClick={handleWishlistToggle}
          aria-label='Save to Wishlist'
          className='absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer z-10'
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isLiked
                ? 'fill-[#D9777F] text-[#D9777F]'
                : 'text-gray-600 hover:text-[#D9777F]'
            }`}
          />
        </button>

        {/* Quick View Link Button Overlay on Hover */}
        <Link
          href={`/products/${rec._id}`}
          className='absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md text-xs font-bold text-[#0F382C] shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white flex items-center gap-1.5 shrink-0 z-10'
        >
          <Eye className='w-3.5 h-3.5 text-[#D9777F]' />
          <span>Quick View</span>
        </Link>
      </div>

      {/* Multiple Images Selector Strip */}
      {images.length > 1 && (
        <div className='flex items-center gap-1.5 pt-2.5 px-0.5 overflow-x-auto custom-scrollbar shrink-0'>
          {images.map((img, i) => (
            <button
              key={i}
              type='button'
              onClick={() => setActiveImageIndex(i)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                activeImageIndex === i
                  ? 'border-[#0F382C] scale-105 shadow-xs'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`thumb-${i}`} className='w-full h-full object-cover' />
            </button>
          ))}
        </div>
      )}

      {/* Content Section */}
      <div className='pt-3 space-y-2.5 flex-1 flex flex-col justify-between'>
        <div className='space-y-1 min-w-0'>
          {/* Category Label */}
          <span className='text-[10px] font-extrabold uppercase tracking-wider text-[#D9777F] block truncate'>
            {catName}
          </span>

          {/* Product Title */}
          <Link href={`/products/${rec._id}`} className='block group-hover:text-[#0F382C] transition-colors'>
            <h3 className='font-serif text-sm sm:text-base font-bold text-gray-900 line-clamp-1 leading-snug'>
              {rec.title}
            </h3>
          </Link>
        </div>

        {/* Price & Add to Cart Action Row */}
        <div className='pt-1 flex items-center justify-between gap-2 border-t border-gray-100/80'>
          <div className='flex flex-col'>
            <div className='flex items-baseline gap-1.5'>
              <span className='font-serif text-base sm:text-lg font-extrabold text-[#0F382C]'>
                {formatCurrency(rec.price)}
              </span>
              {hasDiscount && (
                <span className='text-xs text-gray-400 line-through font-medium'>
                  {formatCurrency(rec.mrpPrice!)}
                </span>
              )}
            </div>
            <span className='text-[10px] font-semibold text-emerald-600'>
              {rec.stock > 0 ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          {/* Add to Cart Icon Button */}
          <button
            type='button'
            onClick={handleAddToCart}
            disabled={rec.stock <= 0}
            className={`p-2.5 sm:px-3.5 sm:py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-40 disabled:cursor-not-allowed ${
              added
                ? 'bg-emerald-500 text-white shadow-emerald-200'
                : 'bg-[#0F382C] text-white hover:bg-[#1E5041] hover:scale-105 active:scale-95'
            }`}
            title='Add to Cart'
          >
            {added ? (
              <>
                <Check className='w-4 h-4' />
                <span className='hidden sm:inline'>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className='w-4 h-4 text-[#D4AF37]' />
                <span className='hidden sm:inline'>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
