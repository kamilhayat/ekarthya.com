'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Star,
  Sparkles,
  Check,
  Gift,
  Loader2,
  Flame,
  Heart,
  AlertCircle,
  AlignLeft,
  MessageSquareText,
  ClipboardList,
  Flower2,
  ShieldCheck,
  Truck,
  Tag,
  Layers,
  Package,
  HeartHandshake,
  MapPin,
  RefreshCw,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { SITE_CONFIG } from '@/constants/site-config';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductRecord } from '@/hooks/useProducts';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/lib/utils';
import { Product } from '@/types';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useWishlist, useToggleWishlist } from '@/hooks/useWishlist';
import ShareButton from './ShareButton';
import RelatedProducts from './RelatedProducts';
import StarRating from '@/components/features/reviews/StarRating';
import ReviewForm from '@/components/features/reviews/ReviewForm';
import {
  useProductReviews,
  useUserReviewForProduct,
  useCanReviewProduct,
  ReviewRecord,
  ReviewStats,
  ReviewEligibility,
} from '@/hooks/useReviews';
import { formatDistanceToNow } from 'date-fns';

interface TabType {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface ProductDetailsClientProps {
  product: ProductRecord;
  initialReviews: {
    reviews: ReviewRecord[];
    stats: ReviewStats;
  };
  initialUserReview: ReviewRecord | null;
  initialReviewEligibility: ReviewEligibility;
}

export default function ProductDetailClient({
  product,
  initialReviews,
  initialUserReview,
  initialReviewEligibility,
}: ProductDetailsClientProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const { isAuthenticated } = useCurrentUser();
  const { data: wishlistItems = [] } = useWishlist();
  const toggleWishlistMutation = useToggleWishlist();

  const { data: reviewsData, isFetching: reviewsFetching } = useProductReviews(
    product._id,
    initialReviews,
  );
  const { data: userReview } = useUserReviewForProduct(
    product._id,
    initialUserReview,
  );
  const { data: reviewEligibility } = useCanReviewProduct(
    product._id,
    initialReviewEligibility,
  );

  const reviews = reviewsData?.reviews ?? initialReviews.reviews;
  const displayedReviews = userReview
    ? reviews.filter((review) => review.id !== userReview.id)
    : reviews;
  const reviewStats = reviewsData?.stats ?? initialReviews.stats;

  const [giftNote, setGiftNote] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [quantity, setQuantity] = useState(1);

  // Pincode Delivery Estimator State
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<{
    checked: boolean;
    valid?: boolean;
    message?: string;
  }>({ checked: false });

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setPincodeStatus({
        checked: true,
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code',
      });
      return;
    }

    // Deliverable estimation
    const isDelhiNCR = /^(11|12|20)/.test(cleanPin);
    const estDays = isDelhiNCR ? '1-2 business days' : '2-4 business days';
    setPincodeStatus({
      checked: true,
      valid: true,
      message: `⚡ Express Delivery available in ${estDays} to PIN ${cleanPin}! Free delivery on eligible orders.`,
    });
  };

  const handleOrderOnWhatsApp = () => {
    const rawPhone = SITE_CONFIG.contact.phone.replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const msg = `Hi Ekarthya! 👋 I would like to order:\n\n🌸 Product: ${product.title}\n💵 Price: ₹${uiProduct.price}\n📦 Quantity: ${quantity}\n🔗 Link: ${SITE_CONFIG.domainUrl}/products/${product._id}\n\nPlease let me know the payment and delivery details!`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const isLiked = wishlistItems.some((item) => {
    const id = (item as { _id: unknown })._id;
    return id != null && String(id) === product._id;
  });

  const catName =
    typeof product.category === 'object' ? product.category?.name : 'Botanical';
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
        'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
      ];

  const uiProduct: Product = {
    id: product._id,
    name: product.title,
    category: catName,
    price: product.price,
    originalPrice:
      product.mrpPrice && product.mrpPrice > product.price
        ? product.mrpPrice
        : undefined,
    rating: product.avgRating ?? 0,
    reviewsCount: product.reviewsCount ?? 0,
    isBestseller: product.isBestSeller || product.isFeatured,
    image: images[0],
    description:
      product.description ||
      'Handcrafted luxury floral arrangement & botanical gift.',
    includesCard: true,
    stock: product.stock,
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
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      window.location.href = '/sign-in';
      return;
    }
    toggleWishlistMutation.mutate(product._id);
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
        <div className='max-container padding-container-sm'>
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
              {product.title}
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
              className='relative w-full h-102 sm:h-112.5 rounded-3xl overflow-hidden bg-white border border-primary-100/50 shadow-lg'
            >
              <img
                src={images[selectedImage]}
                alt={product.title}
                className='w-full h-full object-cover sm:object-contain'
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
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 snap-center transition-all ${selectedImage === idx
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
                {product.title}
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
                  className={`font-semibold flex items-center gap-1 ${product.stock > 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                >
                  {product.stock > 0 ? (
                    <>
                      <Check className='w-4 h-4' /> {product.stock} in stock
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
                    if (val >= 1 && val <= product.stock) {
                      setQuantity(val);
                    }
                  }}
                  min='1'
                  max={product.stock}
                  className='w-16 h-10 text-center rounded-lg border-2 border-gray-200 text-sm font-bold text-gray-800 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-400/30'
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock}
                  className='w-10 h-10 rounded-lg border-2 border-gray-200 flex items-center justify-center font-bold text-lg text-gray-700 hover:border-primary-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white'
                >
                  +
                </motion.button>
                <span className='text-xs text-gray-500 font-medium ml-2'>
                  {product.stock - quantity} remaining
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className='flex gap-3 pt-2'>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || addedToCart}
                className='flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2.5 text-sm shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-linear-to-r from-primary-400 to-primary-500 text-white hover:from-primary-500 hover:to-primary-600'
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
                title={product.title}
                text={`Check out ${product.title} on Ekarthya — ${formatCurrency(uiProduct.price)}`}
              />
            </div>

            {/* Quick Order on WhatsApp Button */}
            <button
              type='button'
              onClick={handleOrderOnWhatsApp}
              className='w-full py-3 px-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/90 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-2xs cursor-pointer'
            >
              <FaWhatsapp className='w-4 h-4 text-[#25D366]' />
              <span>Order Directly on WhatsApp / Custom Inquiry</span>
            </button>

            {/* Pincode Delivery Estimator Checker */}
            <div className='p-4 rounded-2xl bg-stone-50/90 border border-stone-200/70 space-y-2.5'>
              <div className='flex items-center justify-between'>
                <span className='text-xs font-bold text-gray-800 flex items-center gap-1.5'>
                  <Truck className='w-4 h-4 text-primary-600' />
                  Estimate Delivery Timeline
                </span>
                <span className='text-[10px] text-gray-500 font-medium'>
                  All India Express
                </span>
              </div>

              <form onSubmit={handleCheckPincode} className='flex gap-2'>
                <div className='relative flex-1'>
                  <MapPin className='w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2' />
                  <input
                    type='text'
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6));
                      if (pincodeStatus.checked) setPincodeStatus({ checked: false });
                    }}
                    placeholder='Enter 6-digit Pincode (e.g. 110001)'
                    maxLength={6}
                    className='w-full pl-8 pr-3 py-2 text-xs bg-white rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/40 text-gray-800'
                  />
                </div>
                <button
                  type='submit'
                  className='px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 shadow-2xs cursor-pointer'
                >
                  Check
                </button>
              </form>

              {pincodeStatus.checked && (
                <div
                  className={`text-[11px] font-semibold p-2.5 rounded-xl flex items-start gap-2 ${
                    pincodeStatus.valid
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {pincodeStatus.valid ? (
                    <Check className='w-4 h-4 text-emerald-600 shrink-0 mt-0.5' />
                  ) : (
                    <AlertCircle className='w-4 h-4 text-red-500 shrink-0 mt-0.5' />
                  )}
                  <span>{pincodeStatus.message}</span>
                </div>
              )}
            </div>

            {/* No Cancellation & 100% Exchange / Replacement Guarantee Card */}
            <div className='p-3.5 sm:p-4 rounded-2xl bg-linear-to-r from-amber-50/70 via-pink-50/40 to-emerald-50/60 border border-pink-100/90 shadow-2xs space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-xs font-bold text-[#0F382C] flex items-center gap-1.5'>
                  <RefreshCw className='w-3.5 h-3.5 text-secondary-500' />
                  Exchange & Return Policy
                </span>
                <Link
                  href='/refund-policy'
                  className='text-[10px] font-bold text-primary-600 hover:underline'
                >
                  Read Policy
                </Link>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5'>
                <div className='flex items-start gap-2 p-2 rounded-xl bg-white/90 border border-amber-200/60'>
                  <span className='w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1' />
                  <div className='text-[11px] leading-tight'>
                    <span className='font-bold text-gray-900 block'>No Order Cancellation</span>
                    <span className='text-gray-500 font-medium text-[10px]'>Handcrafted custom pieces cannot be cancelled once placed.</span>
                  </div>
                </div>

                <div className='flex items-start gap-2 p-2 rounded-xl bg-white/90 border border-emerald-200/60'>
                  <span className='w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1' />
                  <div className='text-[11px] leading-tight'>
                    <span className='font-bold text-emerald-900 block'>100% Free Replacement</span>
                    <span className='text-emerald-700/80 font-medium text-[10px]'>Full exchange available if damaged or defective on arrival.</span>
                  </div>
                </div>
              </div>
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

        {/* Product Tabs Section - Luxury Editorial Redesign */}
        <div className='bg-white rounded-3xl border border-primary-100 shadow-sm overflow-hidden mb-16'>
          {/* Tab Navigation Bar */}
          <div className='px-4 sm:px-8 pt-6 pb-4 border-b border-primary-100/60 bg-linear-to-r from-stone-50/80 via-white to-primary-50/20'>
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4'>
              <div>
                <span className='px-3 py-1 rounded-full bg-primary-50 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
                  <Sparkles className='w-3 h-3 text-secondary-400' /> Complete Details
                </span>
                <h3 className='font-serif text-lg sm:text-xl font-bold text-gray-900 mt-1'>
                  Product Information & Insights
                </h3>
              </div>
            </div>

            <div
              role='tablist'
              className='grid grid-cols-3 gap-1 sm:gap-2 p-1.5 bg-stone-100/80 rounded-2xl border border-stone-200/50'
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
                    className={`relative w-full flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 whitespace-nowrap cursor-pointer ${isActive
                      ? 'text-primary-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-white/50'
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId='product-tab-indicator'
                        className='absolute inset-0 bg-white rounded-xl shadow-xs border border-primary-100'
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className='relative z-10 flex items-center gap-2'>
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-primary-600' : 'text-gray-400'
                          }`}
                      />
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span
                          className={`text-[10px] font-extrabold min-w-5 px-1.5 py-0.5 rounded-full leading-none transition-colors ${isActive
                            ? 'bg-primary-500 text-white shadow-2xs'
                            : 'bg-gray-200 text-gray-600'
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
          <div className='p-6 sm:p-10'>
            <AnimatePresence mode='wait'>
              {activeTab === 'description' && (
                <motion.div
                  key='description'
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className='space-y-8'
                >
                  {/* Editorial Description Intro */}
                  <div className='bg-linear-to-br from-primary-50/40 via-white to-stone-50/60 p-6 sm:p-8 rounded-3xl border border-primary-100/70 shadow-2xs relative overflow-hidden'>
                    <div className='absolute -right-6 -bottom-6 w-32 h-32 bg-primary-100/30 rounded-full blur-2xl pointer-events-none' />
                    <div className='relative z-10 space-y-3'>
                      <span className='text-[10px] uppercase font-bold text-secondary-500 tracking-widest flex items-center gap-1.5'>
                        <Flower2 className='w-3.5 h-3.5' /> Artisanal Craftsmanship
                      </span>
                      <p className='font-serif text-base sm:text-lg text-gray-800 leading-relaxed italic'>
                        &ldquo;{uiProduct.description}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Highlights Grid */}
                  <div className='space-y-4'>
                    <div className='flex items-center gap-2'>
                      <div className='w-2 h-2 rounded-full bg-primary-500' />
                      <h4 className='font-serif text-base sm:text-lg font-bold text-gray-900 tracking-tight'>
                        Handcrafted Highlights & Quality Guarantee
                      </h4>
                    </div>

                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
                      {[
                        {
                          title: 'Hand-Picked Blooms',
                          desc: 'Sourced directly from certified sustainable flower farms at peak freshness.',
                          icon: Flower2,
                        },
                        {
                          title: 'Artisan Styled',
                          desc: 'Masterfully arranged by our floral design artists with precise care.',
                          icon: Sparkles,
                        },
                        {
                          title: 'Complimentary Note',
                          desc: 'Includes an elegant handwritten custom wax-sealed greeting card.',
                          icon: Gift,
                        },
                        {
                          title: 'Eco-Luxury Box',
                          desc: '100% biodegradable luxury gift packaging with signature satin ribbons.',
                          icon: ShieldCheck,
                        },
                        {
                          title: 'Hydration Shield',
                          desc: 'Stem-locked hydration pack ensuring optimal freshness during transit.',
                          icon: Truck,
                        },
                        {
                          title: 'Guaranteed Fresh',
                          desc: 'Backed by our 7-day extended bloom guarantee or instant replacement.',
                          icon: Check,
                        },
                      ].map((item, idx) => {
                        const ItemIcon = item.icon;
                        return (
                          <div
                            key={idx}
                            className='p-6 rounded-2xl bg-stone-50/80 border border-gray-100/90 hover:border-primary-200 hover:bg-white transition-all duration-300 shadow-2xs hover:shadow-md space-y-2.5 group'
                          >
                            <div className='w-11 h-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors shadow-2xs'>
                              <ItemIcon className='w-5 h-5' />
                            </div>
                            <h5 className='text-sm sm:text-base font-bold text-gray-900 tracking-tight'>
                              {item.title}
                            </h5>
                            <p className='text-xs sm:text-sm text-gray-600 leading-relaxed font-normal'>
                              {item.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div
                  key='reviews'
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className='space-y-8'
                >
                  {/* Reviews Summary Banner */}
                  <div className='bg-linear-to-r from-primary-50/60 via-white to-stone-50/70 p-6 sm:p-8 rounded-3xl border border-primary-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xs'>
                    <div>
                      <span className='text-[11px] uppercase font-bold text-secondary-500 tracking-widest block mb-1'>
                        Verified Feedback
                      </span>
                      <h4 className='font-serif text-xl sm:text-2xl font-bold text-gray-900 tracking-tight'>
                        Customer Experiences & Ratings
                      </h4>
                      <p className='text-xs sm:text-sm text-gray-500 font-medium mt-1'>
                        Real reviews from confirmed orders and customers.
                      </p>
                    </div>

                    <div className='flex items-center gap-4 bg-white px-6 py-4 rounded-2xl border border-primary-100/80 shadow-xs'>
                      <div className='text-center'>
                        <span className='font-serif text-4xl sm:text-5xl font-extrabold text-primary-700 leading-none'>
                          {reviewStats.avgRating > 0 ? reviewStats.avgRating.toFixed(1) : '5.0'}
                        </span>
                        <span className='text-xs text-gray-400 font-bold block mt-1'>out of 5.0</span>
                      </div>
                      <div className='h-12 w-px bg-gray-200' />
                      <div className='space-y-1.5'>
                        <StarRating rating={reviewStats.avgRating || 5} size='md' />
                        <p className='text-xs sm:text-sm font-bold text-gray-700'>
                          {reviewStats.reviewsCount} {reviewStats.reviewsCount === 1 ? 'Review' : 'Reviews'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {isAuthenticated && reviewEligibility?.canReview && !userReview && (
                    <ReviewForm productId={product._id} />
                  )}

                  {isAuthenticated && !reviewEligibility?.canReview && !userReview && (
                    <div className='rounded-2xl border border-dashed border-primary-200 bg-primary-50/30 px-5 py-4 text-xs sm:text-sm text-primary-800 font-medium flex items-center gap-2.5'>
                      <ShieldCheck className='w-4.5 h-4.5 text-primary-500 shrink-0' />
                      <span>
                        {reviewEligibility?.hasReviewed
                          ? 'Thank you! You have already shared your review for this product.'
                          : 'Only customers with a delivered order can submit a verified review.'}
                      </span>
                    </div>
                  )}

                  {!isAuthenticated && (
                    <div className='rounded-2xl border border-dashed border-gray-200 bg-stone-50/60 px-5 py-4 text-xs sm:text-sm text-gray-600 font-medium flex items-center justify-between gap-4'>
                      <span>Purchased this item? Sign in to share your experience with other floral lovers.</span>
                      <Link
                        href='/sign-in'
                        className='px-4 py-2 rounded-xl bg-primary-500 text-white font-bold text-xs sm:text-sm hover:bg-primary-600 transition-colors shrink-0 shadow-2xs'
                      >
                        Sign In
                      </Link>
                    </div>
                  )}

                  {userReview && (
                    <ReviewForm
                      productId={product._id}
                      existingReview={userReview}
                      compact
                    />
                  )}

                  <div className='space-y-4'>
                    {reviewsFetching ? (
                      <div className='flex items-center justify-center py-12'>
                        <Loader2 className='w-6 h-6 animate-spin text-primary-500' />
                      </div>
                    ) : displayedReviews.length === 0 ? (
                      <div className='text-center py-12 rounded-3xl border border-dashed border-gray-200 bg-stone-50/40 space-y-2'>
                        <Star className='w-8 h-8 text-gray-300 mx-auto' />
                        <p className='text-sm font-bold text-gray-700'>No reviews available yet</p>
                        <p className='text-xs text-gray-400'>Be the first verified customer to review this piece!</p>
                      </div>
                    ) : (
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                        {displayedReviews.map((review) => (
                          <motion.div
                            key={review.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className='p-6 rounded-2xl bg-white border border-gray-100 hover:border-primary-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3.5 group'
                          >
                            <div className='flex items-start justify-between gap-3'>
                              <div className='flex items-center gap-3'>
                                <div className='w-10 h-10 rounded-full bg-primary-50 border border-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs'>
                                  {review.author?.charAt(0)?.toUpperCase() || 'C'}
                                </div>
                                <div>
                                  <div className='flex items-center gap-2'>
                                    <p className='text-sm font-bold text-gray-900'>
                                      {review.author}
                                    </p>
                                    <span className='px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-extrabold flex items-center gap-1 border border-emerald-100'>
                                      <Check className='w-3 h-3' /> Verified
                                    </span>
                                  </div>
                                  <p className='text-xs text-gray-400 font-medium mt-0.5'>
                                    {formatDistanceToNow(new Date(review.createdAt), {
                                      addSuffix: true,
                                    })}
                                  </p>
                                </div>
                              </div>
                              <StarRating rating={review.rating} size='sm' />
                            </div>

                            <p className='text-sm text-gray-700 leading-relaxed font-normal italic'>
                              &ldquo;{review.comment}&rdquo;
                            </p>

                            {/* Review Photos Gallery */}
                            {review.images && review.images.length > 0 && (
                              <div className='flex items-center gap-2 pt-1 flex-wrap'>
                                {review.images.map((img, i) => (
                                  <a
                                    key={i}
                                    href={img}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    className='relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-gray-200 hover:border-primary-400 shadow-2xs hover:shadow-md transition-all group/img shrink-0'
                                  >
                                    <img
                                      src={img}
                                      alt={`Review photo by ${review.author}`}
                                      className='w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-300'
                                    />
                                  </a>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'specifications' && (
                <motion.div
                  key='specifications'
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className='space-y-6'
                >
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5'>
                    {[
                      { label: 'SKU Identifier', value: product.sku || 'BLM-FLW-101', icon: Tag },
                      { label: 'Botanical Category', value: catName, icon: Layers },
                      { label: 'Available Inventory', value: `${product.stock} units left`, icon: Package },
                      { label: 'Arrangement Height', value: 'Standard Deluxe (12-14 inches)', icon: Sparkles },
                      { label: 'Product Type', value: 'Artisanal Fresh Arrangement', icon: Flower2 },
                      { label: 'Shelf Longevity', value: '7-14 days with hydration care', icon: HeartHandshake },
                      { label: 'Gift Packaging', value: 'Signature Eco Box & Silk Ribbon', icon: Gift },
                      { label: 'Delivery Guarantee', value: 'Temperature-controlled rapid transit', icon: Truck },
                    ].map((spec, idx) => {
                      const SpecIcon = spec.icon;
                      return (
                        <div
                          key={idx}
                          className='p-5 sm:p-6 rounded-2xl bg-stone-50/80 border border-gray-100 hover:bg-white hover:border-primary-200 transition-all flex items-center justify-between gap-4 shadow-2xs hover:shadow-sm'
                        >
                          <div className='flex items-center gap-3 text-sm sm:text-base font-bold text-gray-700'>
                            <div className='w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-2xs shrink-0'>
                              <SpecIcon className='w-4.5 h-4.5 sm:w-5 sm:h-5' />
                            </div>
                            <span>{spec.label}</span>
                          </div>
                          <span className='text-sm sm:text-base font-extrabold text-gray-900 text-right'>
                            {spec.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Related Products Section */}
        <RelatedProducts
          currentProductId={product._id}
          category={
            typeof product.category === 'object' ? product.category?.slug : product.category
          }
        />
      </div>
    </div>
  );
}
