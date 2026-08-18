import { MetadataRoute } from 'next';
import connectToDatabase from '@/server/mongoose';
import Product from '@/server/models/product.model';
import Category from '@/server/models/category.model';
import { SITE_CONFIG } from '@/constants/site-config';

export const revalidate = 3600; // Auto re-generate sitemap every 1 hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.domainUrl || 'https://www.ekarthya.com';

  // 1. Static Storefront & Policy Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/refund-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    await connectToDatabase();

    // 2. Fetch all active products
    const products = await Product.find({ isActive: { $ne: false } })
      .select('slug updatedAt')
      .lean();

    const productRoutes: MetadataRoute.Sitemap = products
      .filter((p: any) => Boolean(p.slug))
      .map((p: any) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));

    // 3. Fetch all active categories
    const categories = await Category.find({ isActive: { $ne: false } })
      .select('slug updatedAt')
      .lean();

    const categoryRoutes: MetadataRoute.Sitemap = categories
      .filter((c: any) => Boolean(c.slug))
      .map((c: any) => ({
        url: `${baseUrl}/categories/${c.slug}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch (error) {
    console.error('Failed to generate dynamic sitemap:', error);
    return staticRoutes;
  }
}
