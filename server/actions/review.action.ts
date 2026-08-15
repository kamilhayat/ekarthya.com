'use server';

import mongoose from 'mongoose';
import connectToDatabase from '@/server/mongoose';
import Review from '@/server/models/review.model';
import Product from '@/server/models/product.model';
import Order from '@/server/models/order.model';
import { auth } from '@/auth';
import {
  createReviewSchema,
  updateReviewSchema,
  CreateReviewData,
  UpdateReviewData,
} from '@/server/schemas/review.schema';
import {
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';

async function resolveProductId(idOrSlug: string) {
  const product = await Product.findOne({
    $or: [
      { slug: idOrSlug },
      ...(idOrSlug.match(/^[a-f\d]{24}$/i) ? [{ _id: idOrSlug }] : []),
    ],
  })
    .select('_id')
    .lean();

  if (!product) {
    throw new AppError('Product not found', StatusCodes.NOT_FOUND);
  }

  return product._id.toString();
}

function formatReview(review: any) {
  const user =
    review.user && typeof review.user === 'object'
      ? {
          id: review.user._id?.toString?.() || review.user.id,
          name: review.user.name,
        }
      : undefined;

  const product =
    review.product && typeof review.product === 'object'
      ? {
          id: review.product._id?.toString?.() || review.product.id,
          title: review.product.title,
          slug: review.product.slug,
          images: review.product.images || [],
        }
      : undefined;

  return {
    id: review._id?.toString?.() || review.id,
    userId: user?.id || review.user?.toString?.() || review.user,
    author: user?.name || 'Customer',
    productId: product?.id || review.product?.toString?.() || review.product,
    product,
    orderId: review.order?.toString?.() || review.order,
    rating: review.rating,
    comment: review.comment,
    images: Array.isArray(review.images) ? review.images : [],
    verified: true,
    createdAt:
      review.createdAt instanceof Date
        ? review.createdAt.toISOString()
        : review.createdAt,
    updatedAt:
      review.updatedAt instanceof Date
        ? review.updatedAt.toISOString()
        : review.updatedAt,
  };
}

async function syncProductReviewStats(productId: string) {
  const stats = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        reviewsCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]
    ? Math.round(stats[0].avgRating * 10) / 10
    : 0;
  const reviewsCount = stats[0]?.reviewsCount ?? 0;

  await Product.findByIdAndUpdate(productId, { avgRating, reviewsCount });

  return { avgRating, reviewsCount };
}

async function findDeliveredOrderForProduct(userId: string, productId: string) {
  return Order.findOne({
    user: userId,
    status: 'Delivered',
    'items.product': productId,
  })
    .sort({ createdAt: -1 })
    .lean();
}

export async function createReview(data: CreateReviewData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new AppError('Please sign in to leave a review', StatusCodes.UNAUTHORIZED);
    }

    const parsed = createReviewSchema.parse(data);
    const userId = (session.user as any).id;

    await connectToDatabase();

    const productObjectId = await resolveProductId(parsed.productId);

    const existingReview = await Review.findOne({
      user: userId,
      product: productObjectId,
    }).lean();

    if (existingReview) {
      throw new AppError(
        'You have already reviewed this product',
        StatusCodes.CONFLICT,
      );
    }

    const deliveredOrder = await findDeliveredOrderForProduct(
      userId,
      productObjectId,
    );

    if (!deliveredOrder) {
      throw new AppError(
        'You can only review products from delivered orders',
        StatusCodes.FORBIDDEN,
      );
    }

    const product = await Product.findById(productObjectId).lean();
    if (!product || !product.isActive) {
      throw new AppError('Product not found', StatusCodes.NOT_FOUND);
    }

    const review = await Review.create({
      user: userId,
      product: productObjectId,
      order: deliveredOrder._id,
      rating: parsed.rating,
      comment: parsed.comment,
      images: parsed.images || [],
    });

    const stats = await syncProductReviewStats(productObjectId);

    const populated = await Review.findById(review._id)
      .populate('user', 'name')
      .lean();

    return {
      success: true,
      data: formatReview(populated),
      stats,
    };
  } catch (error) {
    handleServerError(error, 'Failed to submit review');
  }
}

export async function updateReview(reviewId: string, data: UpdateReviewData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new AppError('Please sign in to update your review', StatusCodes.UNAUTHORIZED);
    }

    const parsed = updateReviewSchema.parse(data);
    const userId = (session.user as any).id;

    await connectToDatabase();

    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError('Review not found', StatusCodes.NOT_FOUND);
    }

    if (review.user.toString() !== userId) {
      throw new AppError('You can only edit your own review', StatusCodes.FORBIDDEN);
    }

    review.rating = parsed.rating;
    review.comment = parsed.comment;
    if (parsed.images !== undefined) {
      review.images = parsed.images;
    }
    await review.save();

    const stats = await syncProductReviewStats(review.product.toString());

    const populated = await Review.findById(review._id)
      .populate('user', 'name')
      .lean();

    return {
      success: true,
      data: formatReview(populated),
      stats,
    };
  } catch (error) {
    handleServerError(error, 'Failed to update review');
  }
}

export async function getProductReviews(productId: string) {
  try {
    await connectToDatabase();

    const productObjectId = await resolveProductId(productId);

    const product = await Product.findById(productObjectId)
      .select('avgRating reviewsCount')
      .lean();

    if (!product) {
      throw new AppError('Product not found', StatusCodes.NOT_FOUND);
    }

    const reviews = await Review.find({ product: productObjectId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .lean();

    return {
      data: reviews.map(formatReview),
      stats: {
        avgRating: product.avgRating || 0,
        reviewsCount: product.reviewsCount || 0,
      },
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch reviews');
  }
}

export async function getUserReviewForProduct(productId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { data: null };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const productObjectId = await resolveProductId(productId);

    const review = await Review.findOne({
      user: userId,
      product: productObjectId,
    })
      .populate('user', 'name')
      .lean();

    return {
      data: review ? formatReview(review) : null,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch your review');
  }
}

export async function getUserReviews() {
  try {
    const session = await auth();
    if (!session?.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const reviews = await Review.find({ user: userId })
      .populate('user', 'name')
      .populate('product', 'title slug images')
      .sort({ createdAt: -1 })
      .lean();

    return {
      data: reviews.map(formatReview),
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch your reviews');
  }
}

export async function getReviewableProducts() {
  try {
    const session = await auth();
    if (!session?.user) {
      return { data: [] };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const deliveredOrders = await Order.find({
      user: userId,
      status: 'Delivered',
    })
      .sort({ createdAt: -1 })
      .lean();

    const productMap = new Map<
      string,
      { productId: string; name: string; image: string; orderId: string; orderNumber: string }
    >();

    for (const order of deliveredOrders) {
      for (const item of order.items) {
        const productId = item.product.toString();
        if (!productMap.has(productId)) {
          productMap.set(productId, {
            productId,
            name: item.name,
            image: item.image,
            orderId: order._id.toString(),
            orderNumber: order.orderNumber,
          });
        }
      }
    }

    if (productMap.size === 0) {
      return { data: [] };
    }

    const reviewedProductIds = await Review.find({ user: userId })
      .distinct('product');

    const reviewedSet = new Set(
      reviewedProductIds.map((id) => id.toString()),
    );

    const pending = Array.from(productMap.values()).filter(
      (item) => !reviewedSet.has(item.productId),
    );

    const products = await Product.find({
      _id: { $in: pending.map((item) => item.productId) },
      isActive: true,
    })
      .select('title slug images avgRating reviewsCount')
      .lean();

    const productById = new Map(
      products.map((product) => [product._id.toString(), product]),
    );

    return {
      data: pending
        .map((item) => {
          const product = productById.get(item.productId);
          if (!product) return null;

          return {
            productId: item.productId,
            title: product.title,
            slug: product.slug,
            image:
              product.images?.[0] ||
              item.image ||
              'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
            orderId: item.orderId,
            orderNumber: item.orderNumber,
            avgRating: product.avgRating || 0,
            reviewsCount: product.reviewsCount || 0,
          };
        })
        .filter(Boolean),
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch reviewable products');
  }
}

export async function canUserReviewProduct(productId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { canReview: false, hasReviewed: false };
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const productObjectId = await resolveProductId(productId);

    const existingReview = await Review.findOne({
      user: userId,
      product: productObjectId,
    }).lean();

    if (existingReview) {
      return { canReview: false, hasReviewed: true };
    }

    const deliveredOrder = await findDeliveredOrderForProduct(
      userId,
      productObjectId,
    );

    return {
      canReview: Boolean(deliveredOrder),
      hasReviewed: false,
    };
  } catch (error) {
    handleServerError(error, 'Failed to check review eligibility');
  }
}

export async function getFeaturedReviews(limit = 3) {
  try {
    await connectToDatabase();

    const reviews = await Review.find({ rating: { $gte: 4 } })
      .populate('user', 'name')
      .populate('product', 'title')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return {
      data: reviews.map(formatReview),
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch featured reviews');
  }
}
