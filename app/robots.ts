import { Metadata } from 'next';
import { SITE_CONFIG } from '@/constants/site-config';

export default function robots(): {
  rules: {
    userAgent: string;
    allow: string[];
    disallow: string[];
  }[];
  sitemap: string;
} {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/'],
        disallow: [
          '/admin',
          '/admin/*',
          '/account',
          '/account/*',
          '/sign-in',
          '/sign-up',
          '/forgot-password',
          '/reset-password',
          '/api/*',
          '/cart',
          '/checkout',
        ],
      },
    ],
    sitemap: `${SITE_CONFIG.domainUrl}/sitemap.xml`,
  };
}
