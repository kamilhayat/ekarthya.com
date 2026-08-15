'use client';

import Link from 'next/link';
import { Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import { FaInstagram, FaFacebookF, FaPinterestP } from 'react-icons/fa6';
import { FOOTER_NAV_LINKS, SITE_CONFIG } from '@/constants';
import NewsletterCard from '@/components/layout/NewsletterCard';
import { useCategories } from '@/hooks/useCategories';

export default function Footer() {
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  return (
    <footer className='bg-[#FFF5F6] text-gray-800 pt-8 pb-8 mt-12 border-t border-pink-200/60 relative overflow-hidden'>
      <div className='absolute top-0 right-0 w-80 h-80 bg-pink-200/40 rounded-full blur-3xl pointer-events-none' />
      <div className='absolute bottom-0 left-0 w-80 h-80 bg-amber-100/50 rounded-full blur-3xl pointer-events-none' />

      <div className='max-w-7xl mx-auto px-4 sm:px-6  relative z-10 space-y-10'>
        <NewsletterCard />

        <div className='grid grid-cols-1 md:grid-cols-12 gap-8'>
          <div className='md:col-span-5 space-y-4'>
            <Link href='/' className='inline-flex items-center gap-2.5 group'>
              <img
                src='/logo.jpg'
                alt={SITE_CONFIG.siteName}
                className='h-11 w-auto object-contain rounded-full shadow-xs transition-transform duration-300 group-hover:scale-105'
              />
              <div className='flex flex-col'>
                <span className='font-serif text-2xl font-bold tracking-tight text-[#0F382C] leading-none'>
                  Ekarthya
                </span>
                <span className='text-[9px] tracking-widest uppercase text-gray-400 font-bold mt-1'>
                  Handmade & DIY Crafts
                </span>
              </div>
            </Link>

            <p className='text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm'>
              Crafting bespoke botanical arrangements, preserved floral cloches, and artisanal handmade DIY kits with love.
            </p>

            {/* Social Media Links */}
            <div className='flex items-center gap-2.5 pt-1'>
              {SITE_CONFIG.socialLinks.instagram && (
                <a
                  href={SITE_CONFIG.socialLinks.instagram}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='Follow us on Instagram'
                  className='w-8 h-8 rounded-full bg-white border border-pink-200/80 text-[#D9777F] flex items-center justify-center hover:bg-linear-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white hover:border-transparent transition-all duration-300 shadow-2xs hover:scale-110 active:scale-95'
                >
                  <FaInstagram className='w-4 h-4' />
                </a>
              )}

              {SITE_CONFIG.socialLinks.facebook && (
                <a
                  href={SITE_CONFIG.socialLinks.facebook}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='Follow us on Facebook'
                  className='w-8 h-8 rounded-full bg-white border border-pink-200/80 text-[#D9777F] flex items-center justify-center hover:bg-[#1877F2] hover:text-white hover:border-transparent transition-all duration-300 shadow-2xs hover:scale-110 active:scale-95'
                >
                  <FaFacebookF className='w-3.5 h-3.5' />
                </a>
              )}

              {SITE_CONFIG.socialLinks.pinterest && (
                <a
                  href={SITE_CONFIG.socialLinks.pinterest}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='Follow us on Pinterest'
                  className='w-8 h-8 rounded-full bg-white border border-pink-200/80 text-[#D9777F] flex items-center justify-center hover:bg-[#BD081C] hover:text-white hover:border-transparent transition-all duration-300 shadow-2xs hover:scale-110 active:scale-95'
                >
                  <FaPinterestP className='w-3.5 h-3.5' />
                </a>
              )}
            </div>

            <div className='space-y-2 pt-1 text-xs text-gray-600 font-medium'>
              {SITE_CONFIG.contact.address && (
                <div className='flex items-center gap-2.5'>
                  <MapPin className='w-4 h-4 text-[#D9777F] shrink-0' />
                  <span>{SITE_CONFIG.contact.address}</span>
                </div>
              )}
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
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat._id}>
                    <Link
                      href={`/categories/${cat.slug || cat._id}`}
                      className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                    >
                      <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                      <span>{cat.name}</span>
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link
                      href='/#catalog'
                      className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                    >
                      <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                      <span>Fresh Rose & Peony Bouquets</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href='/#catalog'
                      className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                    >
                      <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                      <span>Preserved Dried Flower Frames</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href='/#catalog'
                      className='hover:text-[#D9777F] transition-colors flex items-center gap-1.5 group'
                    >
                      <ArrowRight className='w-3 h-3 text-[#D9777F] opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all' />
                      <span>DIY Macrame & Candle Kits</span>
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className='pt-6 border-t border-pink-200/50 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-3'>
          <p>© {new Date().getFullYear()} {SITE_CONFIG.siteName}. All rights reserved.</p>
          
          <div className='flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-gray-600'>
            <Link href='/privacy-policy' className='hover:text-[#D9777F] transition-colors'>
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href='/terms-and-conditions' className='hover:text-[#D9777F] transition-colors'>
              Terms & Conditions
            </Link>
            <span>•</span>
            <Link href='/refund-policy' className='hover:text-[#D9777F] transition-colors'>
              Exchange & Replacement
            </Link>
          </div>

          <p className='flex items-center gap-1 font-medium text-xs text-gray-600'>
            <span>Designed & Developed by</span>
            <a
              href='https://www.kamilhayat.info/'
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
