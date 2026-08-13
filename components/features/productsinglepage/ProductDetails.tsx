'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Star,
  Sparkles,
  Check,
  Gift,
  Loader2,
  Package,
  Flame,
  Heart,
  AlertCircle,
  AlignLeft,
  MessageSquareText,
  ClipboardList,
  type LucideIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProduct } from '@/hooks/useProducts';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/lib/utils';
import { Product } from '@/types';
import { useSession } from 'next-auth/react';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import ShareButton from './ShareButton';
import RelatedProducts from './RelatedProducts';
import StarRating from '@/components/features/reviews/StarRating';
import ReviewForm from '@/components/features/reviews/ReviewForm';
import {
  useProductReviews,
  useUserReviewForProduct,
  useCanReviewProduct,
} from '@/hooks/useReviews';
import { formatDistanceToNow } from 'date-fns';

interface TabType {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export default function ProductDetailClient({
  productSlug,
}: {
  productSlug: string;
}) {
  const router = useRouter();
  const { data: rec, isLoading } = useProduct(productSlug);
  const addToCart = useCartStore((state) => state.addToCart);
  const { data: session } = useSession();
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();
  const productDbId = rec?._id ?? '';
  const { data: reviewsData, isLoading: reviewsLoading } =
    useProductReviews(productDbId);
  const { data: userReview } = useUserReviewForProduct(productDbId);
  const { data: reviewEligibility } = useCanReviewProduct(productDbId);

  const reviews = reviewsData?.reviews ?? [];
  const displayedReviews = userReview
    ? reviews.filter((review) => review.id !== userReview.id)
    : reviews;
  const reviewStats = reviewsData?.stats ?? {
    avgRating: rec?.avgRating ?? 0,
    reviewsCount: rec?.reviewsCount ?? 0,
  };

  const [giftNote, setGiftNote] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [isLiked, setIsLiked] = useState(false);
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-stone-50/40'>
        <div className='text-center space-y-3'>
          <Loader2 className='w-8 h-8 text-primary-600 animate-spin mx-auto' />
          <p className='text-xs font-semibold text-gray-500'>
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (!rec) {
    return (
      <div className='min-h-screen flex items-center justify-center text-center space-y-4 px-4 bg-stone-50/40'>
        <div className='space-y-3'>
          <Package className='w-12 h-12 text-gray-300 mx-auto' />
          <h2 className='font-serif text-2xl font-bold text-gray-800'>
            Product Not Found
          </h2>
          <p className='text-sm text-gray-500'>
            This product may have been removed or is unavailable.
          </p>
          <Link
            href='/products'
            className='inline-block px-6 py-3 rounded-full bg-primary-600 text-white text-sm font-semibold mt-2 hover:bg-primary-700 transition-colors'
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const catName =
    typeof rec.category === 'object' ? rec.category?.name : 'Botanical';
  const images =
    rec.images && rec.images.length > 0
      ? rec.images
      : [
          'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
        ];

  const uiProduct: Product = {
    id: rec._id,
    name: rec.title,
    category: catName,
    price: rec.price,
    originalPrice:
      rec.mrpPrice && rec.mrpPrice > rec.price ? rec.mrpPrice : undefined,
    rating: rec.avgRating ?? 0,
    reviewsCount: rec.reviewsCount ?? 0,
    isBestseller: rec.isBestSeller || rec.isFeatured,
    image: images[0],
    description:
      rec.description ||
      'Handcrafted luxury floral arrangement & botanical gift.',
    includesCard: true,
    stock: rec.stock,
    ribbonOptions: [],
  };

  const discountPct = uiProduct.originalPrice
    ? Math.round(
        ((uiProduct.originalPrice - uiProduct.price) /
          uiProduct.originalPrice) *
          100,
      )
    : 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(uiProduct, '', giftNote);
    }
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const increaseQuantity = () => {
    if (quantity < rec.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleWishlistToggle = async () => {
    if (!session) {
      window.location.href = '/sign-in';
      return;
    }
    toggleWishlistMutation.mutate(rec._id);
    setIsLiked(!isLiked);
  };

  const tabs: TabType[] = [
    { id: 'description', label: 'Description', icon: AlignLeft },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: MessageSquareText,
      badge: reviewStats.reviewsCount,
    },
    { id: 'specifications', label: 'Specifications', icon: ClipboardList },
  ];

  return (
    <div className='min-h-screen bg-stone-50/40'>
      {/* Breadcrumb */}
      <div className='bg-white border-b border-gray-100'>
        <div className='max-container py-4'>
          <div className='flex items-center gap-2 text-xs text-gray-500'>
            <Link
              href='/'
              className='hover:text-primary-600 transition-colors font-medium'
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href='/products'
              className='hover:text-primary-600 transition-colors font-medium'
            >
              Products
            </Link>
            <span>/</span>
            <span className='text-primary-600 font-semibold line-clamp-1'>
              {rec.title}
            </span>
          </div>
        </div>
      </div>

      {/* Main Product Section */}
      <div className='max-container padding-container-sm'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16'>
          {/* LEFT: Image Gallery */}
          <div className='space-y-4'>
            {/* Main Image with Badges */}
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className='relative w-full h-[450px] rounded-3xl overflow-hidden bg-white border border-primary-100/50 shadow-lg'
            >
              <img
                src={images[selectedImage]}
                alt={rec.title}
                className='w-full h-full object-cover'
              />

              {/* Badges */}
              <div className='absolute top-4 left-4 flex flex-col gap-2 z-10'>
                {uiProduct.isBestseller && (
                  <motion.span
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className='px-3 py-1.5 rounded-full bg-gray-900/85 backdrop-blur-sm text-white text-xs font-bold flex items-center gap-1.5 shadow-lg'
                  >
                    <Flame className='w-3.5 h-3.5 text-secondary-400' />{' '}
                    Bestseller
                  </motion.span>
                )}
                {discountPct > 0 && (
                  <motion.span
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className='px-3 py-1.5 rounded-full bg-primary-600 text-white text-xs font-extrabold shadow-lg'
                  >
                    Save {discountPct}%
                  </motion.span>
                )}
              </div>
            </motion.div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className='flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory'>
                {images.map((img, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 snap-center transition-all ${
                      selectedImage === idx
                        ? 'border-primary-600 shadow-lg ring-2 ring-primary-200'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`View ${idx + 1}`}
                      className='w-full h-full object-cover'
                    />
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='space-y-6 flex flex-col justify-between'
          >
            {/* Title, Rating & Stock */}
            <div className='space-y-3'>
              <div className='flex items-center gap-2'>
                <span className='px-2.5 py-1 rounded-full bg-primary-50 text-primary-600 font-semibold border border-primary-100 text-xs font-mono uppercase tracking-wider'>
                  {catName}
                </span>
                {uiProduct.isBestseller && (
                  <span className='px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold border border-amber-100 flex items-center gap-1 text-xs'>
                    <Sparkles className='w-3.5 h-3.5' /> Featured
                  </span>
                )}
              </div>

              <h1 className='font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight'>
                {rec.title}
              </h1>

              <div className='flex flex-wrap items-center gap-4 text-sm'>
                <div className='flex items-center gap-1.5'>
                  <StarRating rating={reviewStats.avgRating} size='md' />
                  <span className='font-bold text-gray-800'>
                    {reviewStats.avgRating > 0
                      ? reviewStats.avgRating.toFixed(1)
                      : 'New'}
                  </span>
                  <span className='text-gray-500'>
                    ({reviewStats.reviewsCount}{' '}
                    {reviewStats.reviewsCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
                <span className='text-gray-300'>•</span>
                <span
                  className={`font-semibold flex items-center gap-1 ${
                    rec.stock > 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {rec.stock > 0 ? (
                    <>
                      <Check className='w-4 h-4' /> {rec.stock} in stock
                    </>
                  ) : (
                    <>
                      <AlertCircle className='w-4 h-4' /> Out of stock
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Price Section */}
            <div className='space-y-2 pb-4 border-b border-gray-200'>
              <div className='flex items-baseline gap-3'>
                <span className='text-4xl font-bold text-gray-900'>
                  {formatCurrency(uiProduct.price)}
                </span>
                {uiProduct.originalPrice && (
                  <span className='text-lg text-gray-400 line-through'>
                    {formatCurrency(uiProduct.originalPrice)}
                  </span>
                )}
              </div>
              <p className='text-xs text-gray-500 font-medium'>
                ✓ Inclusive of all taxes
              </p>
            </div>

            {/* Quantity Selector */}
            <div className='space-y-2'>
              <label className='text-xs font-bold text-gray-800 uppercase tracking-wider'>
                Quantity
              </label>
              <div className='flex items-center gap-3'>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                  className='w-10 h-10 rounded-lg border-2 border-gray-200 flex items-center justify-center font-bold text-lg text-gray-700 hover:border-primary-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white'
                >
                  −
                </motion.button>
                <input
                  type='number'
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    if (val >= 1 && val <= rec.stock) {
                      setQuantity(val);
                    }
                  }}
                  min='1'
                  max={rec.stock}
                  className='w-16 h-10 text-center rounded-lg border-2 border-gray-200 text-sm font-bold text-gray-800 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-400/30'
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={increaseQuantity}
                  disabled={quantity >= rec.stock}
                  className='w-10 h-10 rounded-lg border-2 border-gray-200 flex items-center justify-center font-bold text-lg text-gray-700 hover:border-primary-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white'
                >
                  +
                </motion.button>
                <span className='text-xs text-gray-500 font-medium ml-2'>
                  {rec.stock - quantity} remaining
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className='flex gap-3 pt-2'>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                disabled={rec.stock <= 0 || addedToCart}
                className='flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2.5 text-sm shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-primary-400 to-primary-500 text-white hover:from-primary-500 hover:to-primary-600'
              >
                {addedToCart ? (
                  <>
                    <Check className='w-5 h-5' />
                    Added to Bag!
                  </>
                ) : (
                  <>
                    <ShoppingBag className='w-5 h-5' />
                    Add {quantity} to Bag ·{' '}
                    {formatCurrency(uiProduct.price * quantity)}
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleWishlistToggle}
                className='px-4 py-4 rounded-2xl border-2 border-gray-200 flex items-center justify-center hover:border-primary-300 transition-all bg-white/80 backdrop-blur-sm'
              >
                <Heart
                  className={`w-5 h-5 ${isLiked ? 'fill-primary-600 text-primary-600' : 'text-gray-400'}`}
                />
              </motion.button>

              <ShareButton
                title={rec.title}
                text={`Check out ${rec.title} on Ekarthya — ${formatCurrency(uiProduct.price)}`}
              />
            </div>

            {/* Gift Message */}
            <div className='space-y-2'>
              <label className='text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2'>
                <Gift className='w-3.5 h-3.5 text-primary-600' />
                Personalized Gift Message
              </label>
              <textarea
                rows={3}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder='Add a special message (up to 150 characters)...'
                maxLength={150}
                className='w-full p-3.5 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-transparent resize-none bg-white/80 backdrop-blur-sm placeholder:text-gray-400 transition-all'
              />
              <p className='text-[10px] text-gray-400'>
                {giftNote.length}/150 characters
              </p>
            </div>
          </motion.div>
        </div>

        {/* Product Tabs Section */}
        <div className='bg-white rounded-3xl border border-gray-100/80 shadow-sm overflow-hidden mb-12'>
          {/* Tab Navigation */}
          <div className='px-4 sm:px-6 pt-5 sm:pt-6 pb-4 border-b border-gray-100/70 bg-linear-to-b from-stone-50/50 to-white'>
            <p className='text-[11px] font-bold uppercase tracking-[0.14em] text-primary-500 mb-3 px-1'>
              Product Information
            </p>
            <div
              role='tablist'
              className='flex gap-1 p-1.5 bg-stone-100/90 rounded-2xl overflow-x-auto'
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex-1 min-w-[7.5rem] flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-primary-700'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId='product-tab-indicator'
                        className='absolute inset-0 bg-white rounded-xl shadow-sm border border-primary-100/70'
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className='relative z-10 flex items-center gap-1.5 sm:gap-2'>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-primary-600' : 'text-gray-400'
                        }`}
                      />
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span
                          className={`text-[10px] font-bold min-w-[1.25rem] px-1.5 py-0.5 rounded-full leading-none ${
                            isActive
                              ? 'bg-primary-100 text-primary-700'
                              : 'bg-gray-200/80 text-gray-600'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className='p-6 sm:p-8 md:p-10'>
            <AnimatePresence mode='wait'>
              {activeTab === 'description' && (
                <motion.div
                  key='description'
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className='space-y-4'
                >
                  <div className='prose prose-sm max-w-none'>
                    <p className='text-gray-700 leading-relaxed text-sm'>
                      {uiProduct.description}
                    </p>
                    <div className='mt-6 space-y-3'>
                      <h3 className='font-semibold text-gray-900 text-base'>
                        Key Features:
                      </h3>
                      <ul className='space-y-2'>
                        {[
                          'Hand-picked, premium quality flowers',
                          'Expert floral arrangement by skilled artisans',
                          'Personalized ribbon color options',
                          'Included complimentary gift card',
                          'Fresh delivery guarantee',
                          'Eco-friendly, sustainable packaging',
                        ].map((feature, idx) => (
                          <li
                            key={idx}
                            className='flex items-start gap-3 text-sm text-gray-600'
                          >
                            <Check className='w-4 h-4 text-primary-600 mt-0.5 shrink-0' />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key='reviews'
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className='space-y-6'
                >
                  <div className='flex items-end justify-between'>
                    <div>
                      <h3 className='font-semibold text-gray-900 text-lg mb-2'>
                        Customer Reviews
                      </h3>
                      <p className='text-sm text-gray-500'>
                        Real feedback from verified purchases
                      </p>
                    </div>
                    <div className='text-right'>
                      <p className='text-3xl font-bold text-gray-900'>
                        {reviewStats.avgRating > 0
                          ? reviewStats.avgRating.toFixed(1)
                          : '—'}
                      </p>
                      <StarRating
                        rating={reviewStats.avgRating}
                        size='md'
                        className='justify-end mt-1'
                      />
                      <p className='text-xs text-gray-500 mt-1'>
                        Based on {reviewStats.reviewsCount}{' '}
                        {reviewStats.reviewsCount === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>

                  {session && reviewEligibility?.canReview && !userReview && (
                    <ReviewForm productId={rec._id} />
                  )}

                  {session && !reviewEligibility?.canReview && !userReview && (
                    <div className='rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500'>
                      {reviewEligibility?.hasReviewed
                        ? 'You have already reviewed this product.'
                        : 'Only customers with a delivered order can leave a review.'}
                    </div>
                  )}

                  {!session && (
                    <div className='rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500'>
                      <Link
                        href='/sign-in'
                        className='font-semibold text-primary-600 hover:text-primary-700'
                      >
                        Sign in
                      </Link>{' '}
                      to write a review after your order is delivered.
                    </div>
                  )}

                  {userReview && (
                    <ReviewForm
                      productId={rec._id}
                      existingReview={userReview}
                      compact
                    />
                  )}

                  <div className='space-y-4 mt-6'>
                    {reviewsLoading ? (
                      <div className='flex items-center justify-center py-8'>
                        <Loader2 className='w-5 h-5 animate-spin text-primary-600' />
                      </div>
                    ) : displayedReviews.length === 0 ? (
                      <div className='text-center py-10 rounded-xl border border-dashed border-gray-200 bg-gray-50/50'>
                        <Star className='w-8 h-8 text-gray-300 mx-auto mb-2' />
                        <p className='text-sm font-semibold text-gray-600'>
                          {userReview ? 'No other reviews yet' : 'No reviews yet'}
                        </p>
                        <p className='text-xs text-gray-500 mt-1'>
                          {userReview
                            ? 'Your review is shown above'
                            : 'Be the first to share your experience'}
                        </p>
                      </div>
                    ) : (
                      displayedReviews.map((review) => (
                        <motion.div
                          key={review.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className='p-4 rounded-xl border border-gray-100 hover:border-primary-200 transition-all'
                        >
                          <div className='flex items-start justify-between mb-2'>
                            <div>
                              <div className='flex items-center gap-2'>
                                <p className='font-semibold text-gray-900 text-sm'>
                                  {review.author}
                                </p>
                                {review.verified && (
                                  <span className='px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold flex items-center gap-1'>
                                    <Check className='w-3 h-3' /> Verified
                                  </span>
                                )}
                              </div>
                              <p className='text-xs text-gray-500'>
                                {formatDistanceToNow(new Date(review.createdAt), {
                                  addSuffix: true,
                                })}
                              </p>
                            </div>
                            <StarRating rating={review.rating} size='sm' />
                          </div>
                          <p className='text-sm text-gray-700 leading-relaxed'>
                            {review.comment}
                          </p>
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'specifications' && (
                <motion.div
                  key='specifications'
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className='space-y-4'
                >
                  <table className='w-full text-sm'>
                    <tbody className='space-y-3'>
                      {[
                        { label: 'SKU', value: rec.sku },
                        { label: 'Category', value: catName },
                        {
                          label: 'Stock Available',
                          value: `${rec.stock} units`,
                        },
                        { label: 'Size', value: 'Standard (12 inches)' },
                        { label: 'Type', value: 'Fresh Floral Arrangement' },
                        {
                          label: 'Shelf Life',
                          value: '7-10 days with proper care',
                        },
                        {
                          label: 'Packaging',
                          value: 'Eco-friendly cardboard box',
                        },
                        {
                          label: 'Delivery Method',
                          value: 'Standard & Same-day available',
                        },
                      ].map((spec, idx) => (
                        <tr
                          key={idx}
                          className='border-b border-gray-100 last:border-b-0'
                        >
                          <td className='py-3 text-gray-600 font-medium'>
                            {spec.label}
                          </td>
                          <td className='py-3 text-gray-900 text-right'>
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Related Products Section */}
        <RelatedProducts
          currentProductId={rec._id}
          category={
            typeof rec.category === 'object' ? rec.category?.slug : rec.category
          }
        />
      </div>
    </div>
  );
}
