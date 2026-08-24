import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Tag,
  Users,
  Settings,
  User as UserIcon,
  Heart,
  MapPin,
  Star,
  Mail,
  MessageSquare,
  CreditCard,
  LucideIcon,
} from 'lucide-react';
import { UserRole } from '@/types/user';

export interface SidebarGroup {
  section: string;
  links: SidebarLink[];
}

export interface SidebarLink {
  name: string;
  href: string;
  icon: LucideIcon;
  role: UserRole | 'all';
  badge?: string;
}

export const ADMIN_SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    section: 'OVERVIEW',
    links: [
      {
        name: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
        role: 'admin',
      },
    ],
  },
  {
    section: 'MANAGEMENT',
    links: [
      {
        name: 'Products',
        href: '/admin/products',
        icon: Package,
        role: 'admin',
      },
      {
        name: 'Categories',
        href: '/admin/categories',
        icon: FolderTree,
        role: 'admin',
      },
      {
        name: 'Orders',
        href: '/admin/orders',
        icon: ShoppingBag,
        role: 'admin',
      },
      {
        name: 'Payments',
        href: '/admin/payments',
        icon: CreditCard,
        role: 'admin',
      },
      {
        name: 'Coupons',
        href: '/admin/coupons',
        icon: Tag,
        role: 'admin',
      },
      {
        name: 'Newsletters',
        href: '/admin/newsletters',
        icon: Mail,
        role: 'admin',
      },
      {
        name: 'Contact Messages',
        href: '/admin/contact-messages',
        icon: MessageSquare,
        role: 'admin',
      },
      {
        name: 'Users',
        href: '/admin/users',
        icon: Users,
        role: 'admin',
      },
    ],
  },
  {
    section: 'SETTINGS',
    links: [
      {
        name: 'Store Settings',
        href: '/admin/settings',
        icon: Settings,
        role: 'admin',
      },
    ],
  },
];

export const CUSTOMER_SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    section: 'ACCOUNT',
    links: [
      {
        name: 'My Profile',
        href: '/account/profile',
        icon: UserIcon,
        role: 'customer',
      },
      {
        name: 'My Orders',
        href: '/account/my-orders',
        icon: ShoppingBag,
        role: 'customer',
      },
    ],
  },
  {
    section: 'PREFERENCES',
    links: [
      {
        name: 'Rate & Review',
        href: '/account/rate-and-review',
        icon: Star,
        role: 'customer',
      },
      {
        name: 'Wishlist',
        href: '/account/wishlist',
        icon: Heart,
        role: 'customer',
      },
      {
        name: 'Saved Addresses',
        href: '/account/addresses',
        icon: MapPin,
        role: 'customer',
      },
    ],
  },
];
