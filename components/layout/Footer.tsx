'use client';

import Link from 'next/link';
import {
  Flower2,
  Heart,
  Truck,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Award,
} from 'lucide-react';
import { FOOTER_NAV_LINKS, FOOTER_CATEGORIES, SITE_CONFIG } from '@/constants';
import NewsletterCard from '@/components/layout/NewsletterCard';

const VALUE_PILLARS = [
  {
    icon: Truck,
    iconBg: 'bg-rose-50',
    iconColor: 'text-[#D9777F]',
    title: 'Same Day Delivery',
    description: 'Fresh arrangements delivered.',
  },
  {
    icon: Heart,
    iconBg: 'bg-amber-50',
    iconColor: 'text-[#D4AF37]',
    title: '100% Artisan Handmade',
    description: 'Preserved flora & craft kits.',
  },
  {
    icon: ShieldCheck,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
    title: 'Live Order Tracking',
    description: 'Real-time status updates.',
  },
  {
    icon: Award,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    title: 'Luxury Quality',
    description: 'Premium preserved floral art.',
  },
];

export default function Footer() {
  return (
    <footer className='bg-[#FFF5F6] text-gray-800 pt-8 pb-8 mt-12 border-t border-pink-200/60 relative overflow-hidden'>
      <div className='absolute top-0 right-0 w-80 h-80 bg-pink-200/40 rounded-full blur-3xl pointer-events-none' />
      <div className='absolute bottom-0 left-0 w-80 h-80 bg-amber-100/50 rounded-full blur-3xl pointer-events-none' />

      <div className='max-w-7xl mx-auto px-4 sm:px-6  relative z-10 space-y-10'>
        <NewsletterCard />

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pb-8 border-b border-pink-200/50'>
          {VALUE_PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={index}
                className='flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-pink-100/70 shadow-2xs'
              >
                <div className={`p-2.5 rounded-xl ${pillar.iconBg} ${pillar.iconColor} shrink-0`}>
                  <Icon className='w-5 h-5' />
                </div>
                <div>
                  <h4 className='font-serif text-sm font-bold text-gray-900'>{pillar.title}</h4>
                  <p className='text-[11px] text-gray-500 mt-0.5'>{pillar.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className='grid grid-cols-1 md:grid-cols-12 gap-8'>
          <div className='md:col-span-5 space-y-4'>
            <Link href='/' className='inline-flex items-center gap-2.5 group'>
              <div className='w-10 h-10 rounded-2xl bg-[#0F382C] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform'>
                <Flower2 className='w-5 h-5 text-[#D4AF37]' />
              </div>
              <div className='flex flex-col'>
                <span className='font-serif text-2xl font-bold tracking-tight text-[#0F382C] leading-none'>
                  Blossom <span className='text-[#D9777F] font-normal'>&</span> DIY
                </span>
                <span className='text-[9px] tracking-widest uppercase text-gray-400 font-bold mt-1'>
                  Botanical Studio
                </span>
              </div>
            </Link>

            <p className='text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm'>
              Crafting bespoke botanical arrangements, preserved floral cloches, and artisanal handmade DIY kits with love.
            </p>

            <div className='space-y-2 pt-1 text-xs text-gray-600 font-medium'>
              <div className='flex items-center gap-2.5'>
                <MapPin className='w-4 h-4 text-[#D9777F] shrink-0' />
                <span>{SITE_CONFIG.contact.address}</span>
              </div>
              <div className='flex items-center gap-2.5'>
                <Phone className='w-4 h-4 text-[#D9777F] shrink-0' />
                <span>{SITE_CONFIG.contact.phone}</span>
              </div>
              <div className='flex items-center gap-2.5'>
                <Mail className='w-4 h-4 text-[#D9777F] shrink-0' />
                <span>{SITE_CONFIG.contact.email}</span>
              </div>
            </div>
          </div>

          <div className='md:col-span-3 space-y-3'>
            <h5 className='font-serif text-sm font-bold text-[#0F382C] uppercase tracking-wider'>
              Quick Navigation
            </h5>
            <ul className='space-y-2 text-xs sm:text-sm text-gray-600 font-medium'>
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                  >
                    <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className='md:col-span-4 space-y-3'>
            <h5 className='font-serif text-sm font-bold text-[#0F382C] uppercase tracking-wider'>
              Botanical Collections
            </h5>
            <ul className='space-y-2 text-xs sm:text-sm text-gray-600 font-medium'>
              {FOOTER_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    href='/products'
                    className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                  >
                    <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                    <span>{cat}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className='pt-6 border-t border-pink-200/50 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-3'>
          <p>© {new Date().getFullYear()} {SITE_CONFIG.siteName}. All rights reserved.</p>
          <p className='flex items-center gap-1 font-medium text-xs text-gray-600'>
            <span>Designed & Developed by</span>
            <a
              href='https://kamilhayat.info'
              target='_blank'
              rel='noreferrer'
              className='font-bold text-[#0F382C] hover:text-[#D9777F] hover:underline transition-colors flex items-center gap-1'
            >
              Kamil Hayat
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
