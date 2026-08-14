import { Metadata } from 'next';
import Link from 'next/link';
import { RefreshCw, Clock, Camera, CheckCircle2, XCircle, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

export const metadata: Metadata = {
  title: `Refund & Cancellation Policy — ${SITE_CONFIG.siteName}`,
  description: `Refund, replacement, and order cancellation policy for ${SITE_CONFIG.siteName} products.`,
  keywords: [
    'Refund Policy',
    'Order Cancellation Policy',
    'Ekarthya Return Policy',
    '50 Percent Cancellation Refund',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.domainUrl}/refund-policy`,
  },
};

const SECTIONS = [
  {
    icon: Clock,
    title: '1. Strict Order Cancellation Policy',
    content: `Once an order is placed, it immediately enters our production & crafting queue and cannot be freely cancelled.
• Due to the custom, handcrafted nature of our floral arrangements and DIY kits, once an order is placed, cancellation is generally not permitted.
• If an order is cancelled for any reason originating from the customer/end-user (e.g. change of mind, incorrect address, accidental order, or date change), a maximum refund of 50% of the total order value will be issued. The remaining 50% will be retained to cover non-recoverable material, floral preparation, and labor costs.
• To request a cancellation, please email ${SITE_CONFIG.contact.email} or call ${SITE_CONFIG.contact.phone} immediately with your order number. Once an order has been dispatched, no cancellation or refund requests will be accepted.`,
  },
  {
    icon: RefreshCw,
    title: '2. Damaged or Defective Items',
    content: `We take extreme care in packaging preserved floral cloches, fresh arrangements, and craft kits. However, if your package arrives damaged or defective:
• Report the damage within 24 hours of delivery by emailing ${SITE_CONFIG.contact.email}.
• Please attach a clear photo or unboxing video showing the shipping label and damaged item.
• Upon verification, we will immediately dispatch a free replacement or initiate a full refund.`,
  },
  {
    icon: Camera,
    title: '3. Return & Replacement Conditions',
    content: `Due to the perishable nature of fresh flowers and custom handcrafted items:
• Returns based solely on personal preference changes are not accepted.
• Eligible replacements or refunds apply for damaged goods, wrong items received, or missing items in DIY craft kits.
• Approved refunds will be processed back to your original payment method or bank account within 5-7 business days.`,
  },
  {
    icon: CheckCircle2,
    title: '4. Non-Refundable Scenarios',
    content: `Refunds or replacements will NOT be provided in the following cases:
• Incorrect delivery address or unreachable phone number provided during checkout.
• Recipient refusing to accept the delivery.
• Damage caused after successful delivery due to improper handling or care.`,
  },
  {
    icon: Mail,
    title: '5. Contact Support for Refunds',
    content: `If you have any questions or require help with a return or refund, reach out to our dedicated support team at ${SITE_CONFIG.contact.email} or ${SITE_CONFIG.contact.phone}.`,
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
            Refund & Cancellation Policy
          </h1>
          <p className='text-xs sm:text-sm text-gray-500 font-medium max-w-xl mx-auto leading-relaxed'>
            Learn how cancellations, replacements, and refunds are handled at {SITE_CONFIG.siteName}.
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
