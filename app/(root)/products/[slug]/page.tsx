import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import ProductDetailClient from '@/components/features/productsinglepage/ProductDetails';
import { getProductById } from '@/server/actions';
import {
  getProductReviews,
  getUserReviewForProduct,
  canUserReviewProduct,
} from '@/server/actions/review.action';
import { ProductRecord } from '@/hooks/useProducts';

export const revalidate = 300; // 5-minute safety revalidation + instant on-demand admin purge

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const product = await getProductById(slug);
    return {
      title: `${product.title} | Ekarthya Handmade & DIY Crafts`,
      description:
        product.description ||
        `Shop ${product.title} at Ekarthya — handcrafted with care.`,
      keywords: [
        product.title,
        `Buy ${product.title}`,
        'Ekarthya',
        'Handmade Floral',
        'Craft Kits India',
      ],
      alternates: {
        canonical: `https://ekarthya.com/products/${slug}`,
      },
    };
  } catch {
    return {
      title: 'Product Not Found | Ekarthya',
    };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product: ProductRecord;
  try {
    product = (await getProductById(slug)) as unknown as ProductRecord;
  } catch {
    notFound();
  }

  if (!product?._id) {
    notFound();
  }

  const [reviewsRes, userReviewRes, eligibilityRes] = await Promise.all([
    getProductReviews(product._id),
    getUserReviewForProduct(product._id),
    canUserReviewProduct(product._id),
  ]);

  return (
    <ProductDetailClient
      product={product}
      initialReviews={{
        reviews: reviewsRes?.data ?? [],
        stats: reviewsRes?.stats ?? {
          avgRating: product.avgRating ?? 0,
          reviewsCount: product.reviewsCount ?? 0,
        },
      }}
      initialUserReview={userReviewRes?.data ?? null}
      initialReviewEligibility={{
        canReview: eligibilityRes?.canReview ?? false,
        hasReviewed: eligibilityRes?.hasReviewed ?? false,
      }}
    />
  );
}
