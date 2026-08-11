import { NavLink } from '@/types';
export * from './site-config';

export const NAV_LINKS: NavLink[] = [
  { name: 'Home', href: '/', iconName: 'Home' },
  { name: 'About', href: '/about', iconName: 'Info' },
  { name: 'Collection', href: '/#catalog', iconName: 'Flower2' },
];

export const FOOTER_NAV_LINKS: NavLink[] = [
  { name: 'Home', href: '/' },
  { name: 'About Studio', href: '/about' },
  { name: 'Floral Collection', href: '/#catalog' },
  { name: 'Order Tracking Portal', href: '/sign-in' },
];

export const FOOTER_CATEGORIES = [
  'Fresh Rose & Peony Bouquets',
  'Preserved Dried Flower Frames',
  'DIY Macrame & Candle Kits',
  'Custom Gift Baskets & Cards',
];

export const PRODUCT_CATEGORIES = [
  'All Products',
  'Fresh Bouquets',
  'Handmade DIY Kits',
  'Preserved Flora',
] as const;

export const RIBBON_OPTIONS = [
  'Blush Pink',
  'Champagne Gold',
  'Emerald Velvet',
  'Classic Red',
  'Soft Lavender',
  'Jute String',
] as const;

export const ORDER_STATUSES = [
  'Order Placed',
  'Arranging',
  'Quality Inspected',
  'Out for Delivery',
  'Delivered',
] as const;

export const THEME_COLORS = {
  rosePrimary: '#D9777F',
  roseDark: '#B85059',
  emeraldDeep: '#0F382C',
  emeraldLight: '#1E5041',
  sageSoft: '#8A9A86',
  creamWarm: '#FAF7F2',
  goldAccent: '#D4AF37',
  blushPink: '#FFF0F2',
};
