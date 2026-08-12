'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShoppingBag,
  Star,
  Sparkles,
  Check,
  Gift,
  Truck,
  Shield,
  RefreshCw,
  Loader2,
  Package,
  Flame,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useProduct } from '@/hooks/useProducts';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/lib/utils';
import { Product } from '@/types';

const RIBBON_OPTIONS = ['Crimson Red', 'Blush Pink', 'Gold Satin', 'Pure White'];

export default function ProductDetailClient({
  productId,
}: {
  productId: string;
}) {
  const router = useRouter();
  const { data: rec, isLoading } = useProduct(productId);
  const addToCart = useCartStore((state) => state.addToCart);

  const [selectedRibbon, setSelectedRibbon] = useState(RIBBON_OPTIONS[0]);
  const [giftNote, setGiftNote] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center space-y-3'>
          <Loader2 className='w-8 h-8 text-[#D9777F] animate-spin mx-auto' />
          <p className='text-xs font-semibold text-gray-500'>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!rec) {
    return (
      <div className='min-h-screen flex items-center justify-center text-center space-y-4 px-4'>
        <div className='space-y-3'>
          <Package className='w-12 h-12 text-gray-300 mx-auto' />
          <h2 className='font-serif text-2xl font-bold text-gray-800'>Product Not Found</h2>
          <p className='text-sm text-gray-500'>This product may have been removed or is unavailable.</p>
          <Link href='/' className='inline-block px-6 py-3 rounded-full bg-[#0F382C] text-white text-sm font-semibold mt-2'>
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  const catName = typeof rec.category === 'object' ? rec.category?.name : 'Botanical';
  const images =
    rec.images && rec.images.length > 0
      ? rec.images
      : ['https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80'];

  const uiProduct: Product = {
    id: rec._id,
    name: rec.title,
    category: catName,
    price: rec.price,
    originalPrice: rec.mrpPrice && rec.mrpPrice > rec.price ? rec.mrpPrice : undefined,
    rating: 4.9,
    reviewsCount: 24,
    isBestseller: rec.isBestSeller || rec.isFeatured,
    image: images[0],
    description: rec.description || 'Handcrafted luxury floral arrangement & botanical gift.',
    ribbonOptions: RIBBON_OPTIONS,
    includesCard: true,
    stock: rec.stock,
  };

  const discountPct =
    uiProduct.originalPrice
      ? Math.round(((uiProduct.originalPrice - uiProduct.price) / uiProduct.originalPrice) * 100)
      : 0;

  const handleAddToCart = () => {
    addToCart(uiProduct, selectedRibbon, giftNote);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  return (
    <div className='min-h-screen bg-[#FAF7F2]'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10'>

        {/* Breadcrumb */}
        <div className='flex items-center gap-2 text-xs text-gray-500'>
          <Link href='/' className='hover:text-[#D9777F] transition-colors font-medium'>
            Home
          </Link>
          <span>/</span>
          <span className='text-[#8A9A86] font-medium'>{catName}</span>
          <span>/</span>
          <span className='text-gray-800 font-semibold line-clamp-1 max-w-50'>{rec.title}</span>
        </div>

        {/* Main Product Layout */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16'>

          {/* LEFT: Image Gallery */}
          <div className='space-y-4'>
            {/* Main Image */}
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className='aspect-square rounded-3xl overflow-hidden bg-white border border-pink-100/80 shadow-sm relative'
            >
              <img
                src={images[selectedImage]}
                alt={rec.title}
                className='w-full h-full object-cover'
              />
              {uiProduct.isBestseller && (
                <span className='absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#0F382C] text-white text-xs font-bold flex items-center gap-1.5 shadow-md'>
                  <Flame className='w-3.5 h-3.5 text-secondary-300' /> Bestseller
                </span>
              )}
              {discountPct > 0 && (
                <span className='absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#D9777F] text-white text-xs font-bold shadow-md'>
                  {discountPct}% OFF
                </span>
              )}
            </motion.div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className='flex gap-3 overflow-x-auto pb-1'>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      selectedImage === idx
                        ? 'border-[#D9777F] shadow-md scale-105'
                        : 'border-gray-200 hover:border-pink-200'
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className='w-full h-full object-cover' />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Details */}
          <div className='space-y-6'>

            {/* Title & Rating */}
            <div className='space-y-2'>
              <div className='flex items-center gap-2 text-xs'>
                <span className='px-2.5 py-1 rounded-full bg-pink-50 text-[#D9777F] font-semibold border border-pink-100'>
                  {catName}
                </span>
                {uiProduct.isBestseller && (
                  <span className='px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold border border-amber-100 flex items-center gap-1'>
                    <Sparkles className='w-3 h-3' /> Featured
                  </span>
                )}
              </div>

              <h1 className='font-serif text-3xl sm:text-4xl font-bold text-[#0F382C] leading-tight'>
                {rec.title}
              </h1>

              <div className='flex items-center gap-2 text-xs text-gray-500'>
                <div className='flex items-center gap-1'>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className='w-3.5 h-3.5 fill-amber-400 text-amber-400' />
                  ))}
                </div>
                <span className='font-semibold text-gray-700'>4.9</span>
                <span>(24 reviews)</span>
                <span>•</span>
                <span className='text-emerald-600 font-semibold'>
                  {rec.stock > 0 ? `${rec.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className='flex items-baseline gap-3 pt-1'>
              <span className='text-3xl font-bold text-[#0F382C]'>
                {formatCurrency(uiProduct.price)}
              </span>
              {uiProduct.originalPrice && (
                <span className='text-base text-gray-400 line-through'>
                  {formatCurrency(uiProduct.originalPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <span className='text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full'>
                  Save {discountPct}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className='text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-4'>
              {uiProduct.description}
            </p>

            {/* Ribbon Selection */}
            <div className='space-y-3'>
              <label className='block text-xs font-bold text-gray-800 uppercase tracking-wider'>
                Choose Ribbon Wrap Color
              </label>
              <div className='grid grid-cols-2 gap-2.5'>
                {RIBBON_OPTIONS.map((ribbon) => {
                  const isSelected = selectedRibbon === ribbon;
                  return (
                    <button
                      key={ribbon}
                      type='button'
                      onClick={() => setSelectedRibbon(ribbon)}
                      className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between border-2 transition-all ${
                        isSelected
                          ? 'bg-[#0F382C] text-white border-[#0F382C] shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-pink-300'
                      }`}
                    >
                      <span>{ribbon}</span>
                      {isSelected && <Check className='w-3.5 h-3.5 text-secondary-300' />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gift Note */}
            <div className='space-y-2'>
              <label className='text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5'>
                <Gift className='w-3.5 h-3.5 text-[#D9777F]' />
                Personalized Gift Message (Optional)
              </label>
              <textarea
                rows={3}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder='e.g. Wishing you a beautiful birthday! With love, Riya ♡'
                className='w-full p-3.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D9777F]/50 resize-none bg-white leading-relaxed'
              />
            </div>

            {/* Add to Cart CTA */}
            <button
              onClick={handleAddToCart}
              disabled={rec.stock <= 0 || addedToCart}
              className='w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 text-sm shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed bg-[#0F382C] text-[#FAF7F2] hover:bg-[#144738]'
            >
              {addedToCart ? (
                <>
                  <Check className='w-5 h-5 text-secondary-300' />
                  Added to Bag!
                </>
              ) : (
                <>
                  <ShoppingBag className='w-5 h-5' />
                  Add to Botanical Bag · {formatCurrency(uiProduct.price)}
                </>
              )}
            </button>

            {/* Trust Badges */}
            <div className='grid grid-cols-3 gap-3 pt-2'>
              {[
                { icon: Truck, label: 'Free Delivery', sub: 'Orders above ₹999' },
                { icon: Shield, label: 'Fresh Guarantee', sub: '100% quality assured' },
                { icon: RefreshCw, label: 'Easy Returns', sub: 'Within 24 hours' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className='text-center p-3 rounded-2xl bg-white border border-gray-100 shadow-2xs space-y-1'>
                  <Icon className='w-4 h-4 text-[#D9777F] mx-auto' />
                  <p className='text-[10px] font-bold text-gray-800'>{label}</p>
                  <p className='text-[10px] text-gray-400 leading-tight'>{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
