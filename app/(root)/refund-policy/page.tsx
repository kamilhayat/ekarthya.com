import { Metadata } from 'next';
import Link from 'next/link';
import { RefreshCw, Clock, Camera, CheckCircle2, XCircle, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

export const metadata: Metadata = {
  title: `Exchange & Replacement Policy — ${SITE_CONFIG.siteName}`,
  description: `Exchange, Replacement, and Policy for ${SITE_CONFIG.siteName} products.`,
  keywords: [
    'Exchange Policy',
    'Replacement Policy',
    'Ekarthya Return Policy',
    'No Cancellation Policy',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.domainUrl}/refund-policy`,
  },
};

const SECTIONS = [
  {
    icon: XCircle,
    title: '1. No Order Cancellation Policy',
    content: `Due to the customized, handmade, and perishable nature of our floral bouquets, preserved arrangements, and artisanal DIY craft kits:
• Once an order is placed, cancellation is NOT permitted under any circumstances.
• As soon as an order is confirmed, preparation of fresh flowers, custom card notes, and crafting begins immediately in our studio.
• Please review all order details (recipient contact, delivery address, and date) carefully before placing your order.`,
  },
  {
    icon: RefreshCw,
    title: '2. 100% Exchange & Free Replacement Guarantee',
    content: `We prioritize delivering your handcrafted items in pristine condition. If your order arrives damaged, defective, or incorrect:
• Report the issue within 24 hours of delivery by emailing ${SITE_CONFIG.contact.email} or calling ${SITE_CONFIG.contact.phone}.
• Please share a short unboxing video or clear photos showing the package label and damaged/wrong product.
• After a quick genuine review by our team, we will immediately dispatch a 100% FREE replacement or exchange item with express shipping.`,
  },
  {
    icon: Camera,
    title: '3. Exchange & Replacement Eligibility',
    content: `Exchanges and replacements are applicable in the following scenarios:
• Damaged during transit or broken glass cloches / preserved floral domes.
• Incorrect product delivered compared to your ordered item.
• Missing pieces or defective components in DIY craft kits.
• Replacement or exchange items will be processed within 24-48 hours post verification.`,
  },
  {
    icon: CheckCircle2,
    title: '4. Non-Exchangeable Scenarios',
    content: `Replacements or exchanges are NOT provided in the following cases:
• Incorrect delivery address or unreachable recipient phone number provided during checkout.
• Delivery refused by the recipient upon arrival.
• Damage caused after successful delivery due to improper handling, moisture, or direct sunlight on preserved florals.`,
  },
  {
    icon: Mail,
    title: '5. Contact Support for Exchange / Replacement',
    content: `If you have any questions or require an exchange/replacement, reach out to our team at ${SITE_CONFIG.contact.email} or call ${SITE_CONFIG.contact.phone}.`,
  },
];

export default function RefundPolicyPage() {
  return (
    <main className='bg-stone-50/40 min-h-screen'>
      <div className='max-container padding-container-sm max-w-4xl mx-auto space-y-8'>
        {/* Header Banner */}
        <div className='bg-white rounded-3xl border border-primary-100 p-8 sm:p-10 shadow-xs text-center space-y-4 relative overflow-hidden'>
          <div className='absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-emerald-50/60 blur-2xl pointer-events-none' />
          <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest'>
            <RefreshCw className='w-3.5 h-3.5 text-secondary-400' /> Customer Satisfaction
          </span>
          <h1 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
            Exchange & Replacement Policy
          </h1>
          <p className='text-xs sm:text-sm text-gray-500 font-medium max-w-xl mx-auto leading-relaxed'>
            Learn about our free replacement & exchange guarantee at {SITE_CONFIG.siteName}.
          </p>
        </div>

        {/* Content Cards */}
        <div className='space-y-4'>
          {SECTIONS.map(({ icon: Icon, title, content }) => (
            <div key={title} className='bg-white rounded-2xl border border-gray-100 p-6 sm:p-7 shadow-xs space-y-3'>
              <div className='flex items-center gap-3'>
                <div className='w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 text-primary-600 flex items-center justify-center shrink-0'>
                  <Icon className='w-4.5 h-4.5' />
                </div>
                <h2 className='font-serif text-lg font-bold text-gray-900'>{title}</h2>
              </div>
              <p className='text-xs sm:text-sm text-gray-600 font-medium leading-relaxed whitespace-pre-line pl-12'>
                {content}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Navigation */}
        <div className='flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-gray-500 pt-4 border-t border-gray-200'>
          <Link href='/privacy-policy' className='hover:text-primary-600 transition-colors'>
            Privacy Policy
          </Link>
          <span>•</span>
          <Link href='/terms-and-conditions' className='hover:text-primary-600 transition-colors'>
            Terms & Conditions
          </Link>
          <span>•</span>
          <Link href='/contact-us' className='hover:text-primary-600 transition-colors'>
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
}
