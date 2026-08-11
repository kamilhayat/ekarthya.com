'use client';

import { useState } from 'react';
import { Sparkles, Flower2, Layers, Truck, HeartHandshake, ShieldCheck, ShoppingBag, Check, Flame, Heart, Eye } from 'lucide-react';
import Link from 'next/link';
import { ProductRecord } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import { useSession } from 'next-auth/react';
import { Product } from '@/types';

interface ProductShowcaseProps {
  products: ProductRecord[];
}

function ProductCardItem({ rec }: { rec: ProductRecord }) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const { data: session } = useSession();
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
      rating: 4.9,
      reviewsCount: 24,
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

    if (!session) {
      window.location.href = '/sign-in';
      return;
    }

    toggleWishlistMutation.mutate(rec._id);
  };

  return (
    <div className='group relative rounded-3xl bg-white border border-gray-100 p-3 hover:border-primary-200 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full overflow-hidden'>
      <div className='relative w-full h-48 rounded-2xl overflow-hidden bg-gray-50 shrink-0'>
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
          className='absolute top-2.5 right-2.5 w-8.5 h-8.5 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer z-10'
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isLiked
              ? 'fill-primary-500 text-primary-500'
              : 'text-gray-400 hover:text-primary-500'
              }`}
          />
        </button>

        <Link
          href={`/products/${rec._id}`}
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

          <Link href={`/products/${rec._id}`} className='block group-hover:text-primary-600 transition-colors'>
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
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed ${
              added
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

export default function ProductShowcase({ products }: ProductShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { data: categoriesData } = useCategories();

  const categories = categoriesData?.data || [];

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((p) => {
        if (typeof p.category === 'object' && p.category !== null) {
          return (p.category as any)._id === selectedCategory || (p.category as any).name === selectedCategory;
        }
        return p.category === selectedCategory;
      });

  return (
    <div className=''>
      <section
        id='catalog'
        className='max-container padding-container-sm'
      >
        <div className='flex flex-col items-center justify-center text-center gap-6 border-b border-primary-100/80 pb-8 max-w-3xl mx-auto'>
          <div className='space-y-3 flex flex-col items-center justify-center'>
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

          <div className='flex items-center justify-center gap-2 flex-wrap pt-2 w-full'>
            <button
              type='button'
              onClick={() => setSelectedCategory('all')}
              className={`px-4.5 py-2 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer flex items-center gap-2 shadow-2xs ${selectedCategory === 'all'
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                : 'bg-white text-gray-600 hover:text-primary-500 border border-gray-200 hover:border-primary-200'
                }`}
            >
              <Layers className='w-3.5 h-3.5' />
              <span>All Products</span>
              <span className='px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-current font-extrabold'>
                {products.length}
              </span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat._id || selectedCategory === cat.name;

              return (
                <button
                  key={cat._id}
                  type='button'
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`px-4.5 py-2 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer flex items-center gap-2 shadow-2xs ${isSelected
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                    : 'bg-white text-gray-600 hover:text-primary-500 border border-gray-200 hover:border-primary-200'
                    }`}
                >
                  <Flower2 className='w-3.5 h-3.5' />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        {filteredProducts.length === 0 ? (
          <div className='text-center py-16 bg-white rounded-3xl border border-primary-100 p-8 space-y-3 shadow-sm max-w-md mx-auto'>
            <div className='w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 text-primary-400 flex items-center justify-center mx-auto shadow-2xs'>
              <Flower2 className='w-6 h-6 animate-pulse' />
            </div>
            <h3 className='font-serif text-xl font-bold text-gray-900'>No Products Found</h3>
            <p className='text-xs text-gray-500 font-medium'>
              No items available in this category currently. Check back soon!
            </p>
            <button
              type='button'
              onClick={() => setSelectedCategory('all')}
              className='mt-2 px-4 py-2 rounded-xl bg-primary-50 text-primary-500 font-bold text-xs hover:bg-primary-500 hover:text-white transition-all cursor-pointer inline-block'
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2'>
            {filteredProducts.map((rec) => (
              <ProductCardItem key={rec._id} rec={rec} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
