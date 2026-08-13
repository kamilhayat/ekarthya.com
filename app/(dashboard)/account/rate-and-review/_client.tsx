'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, Package, ExternalLink, MessageSquare } from 'lucide-react';
import HeadingBar from '@/components/dashboard/HeadingBar';
import ReviewForm from '@/components/features/reviews/ReviewForm';
import StarRating from '@/components/features/reviews/StarRating';
import {
  useReviewableProducts,
  useUserReviews,
  ReviewableProduct,
  ReviewRecord,
} from '@/hooks/useReviews';
import { formatDistanceToNow } from 'date-fns';

export default function RateAndReviewClient() {
  const { data: reviewable = [], isLoading: reviewableLoading } =
    useReviewableProducts();
  const { data: myReviews = [], isLoading: reviewsLoading } = useUserReviews();
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  const isLoading = reviewableLoading || reviewsLoading;

  return (
    <div className='space-y-8'>
      <HeadingBar
        title='Rate & Review'
        description='Share feedback on products from your delivered orders.'
      />

      <section className='space-y-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-sm font-bold text-primary-700 uppercase tracking-wider'>
            Pending Reviews
          </h2>
          <span className='text-xs font-semibold text-gray-500'>
            {reviewable.length} product{reviewable.length === 1 ? '' : 's'}
          </span>
        </div>

        {isLoading ? (
          <div className='rounded-2xl border border-gray-100 bg-white p-8 text-center text-xs text-gray-400 animate-pulse'>
            Loading products to review...
          </div>
        ) : reviewable.length === 0 ? (
          <div className='rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-10 text-center'>
            <Package className='w-10 h-10 text-gray-300 mx-auto mb-3' />
            <p className='text-sm font-semibold text-gray-700'>
              Nothing to review right now
            </p>
            <p className='text-xs text-gray-500 mt-1 max-w-sm mx-auto'>
              Once an order is marked as delivered, the products will appear here
              for you to rate and review.
            </p>
            <Link
              href='/account/my-orders'
              className='inline-block mt-4 text-xs font-bold text-primary-600 hover:text-primary-700'
            >
              View My Orders
            </Link>
          </div>
        ) : (
          <div className='grid gap-4'>
            {reviewable.map((item: ReviewableProduct) => (
              <div
                key={item.productId}
                className='rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm'
              >
                <div className='flex flex-col sm:flex-row sm:items-start gap-4'>
                  <img
                    src={item.image}
                    alt={item.title}
                    className='w-16 h-16 rounded-xl object-cover border border-gray-100 shrink-0'
                  />
                  <div className='flex-1 min-w-0 space-y-2'>
                    <div className='flex flex-wrap items-start justify-between gap-2'>
                      <div>
                        <p className='font-bold text-sm text-primary-700 line-clamp-2'>
                          {item.title}
                        </p>
                        <p className='text-xs text-gray-500 mt-0.5'>
                          Order {item.orderNumber}
                        </p>
                      </div>
                      <Link
                        href={`/products/${item.slug}`}
                        className='inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700'
                      >
                        View Product
                        <ExternalLink className='w-3 h-3' />
                      </Link>
                    </div>

                    {activeProductId === item.productId ? (
                      <ReviewForm
                        productId={item.productId}
                        compact
                        onSuccess={() => setActiveProductId(null)}
                      />
                    ) : (
                      <button
                        type='button'
                        onClick={() => setActiveProductId(item.productId)}
                        className='inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 transition-colors'
                      >
                        <Star className='w-3.5 h-3.5' />
                        Write Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className='space-y-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-sm font-bold text-primary-700 uppercase tracking-wider'>
            Your Reviews
          </h2>
          <span className='text-xs font-semibold text-gray-500'>
            {myReviews.length} review{myReviews.length === 1 ? '' : 's'}
          </span>
        </div>

        {isLoading ? (
          <div className='rounded-2xl border border-gray-100 bg-white p-8 text-center text-xs text-gray-400 animate-pulse'>
            Loading your reviews...
          </div>
        ) : myReviews.length === 0 ? (
          <div className='rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-10 text-center'>
            <MessageSquare className='w-10 h-10 text-gray-300 mx-auto mb-3' />
            <p className='text-sm font-semibold text-gray-700'>
              No reviews submitted yet
            </p>
            <p className='text-xs text-gray-500 mt-1'>
              Your submitted reviews will appear here.
            </p>
          </div>
        ) : (
          <div className='grid gap-4'>
            {myReviews.map((review: ReviewRecord) => (
              <div
                key={review.id}
                className='rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm space-y-3'
              >
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <div>
                    <p className='font-bold text-sm text-primary-700'>
                      {review.product?.title || 'Product'}
                    </p>
                    <p className='text-xs text-gray-500 mt-0.5'>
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
                {review.product?.slug && (
                  <Link
                    href={`/products/${review.product.slug}`}
                    className='inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700'
                  >
                    View Product
                    <ExternalLink className='w-3 h-3' />
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
