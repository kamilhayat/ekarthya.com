import { Metadata } from 'next';
import Link from 'next/link';
import { FileText, ShoppingBag, Truck, AlertCircle, Scale, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

export const metadata: Metadata = {
  title: `Terms & Conditions — ${SITE_CONFIG.siteName}`,
  description: `Terms and Conditions for using ${SITE_CONFIG.siteName} website, purchasing products, and placing orders.`,
  keywords: [
    'Terms and Conditions',
    'Terms of Service',
    'Ekarthya Terms',
    'Store Policies',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.domainUrl}/terms-and-conditions`,
  },
};

const SECTIONS = [
  {
    icon: FileText,
    title: '1. Overview & Agreement',
    content: `By accessing or purchasing from ${SITE_CONFIG.siteName} (${SITE_CONFIG.domainUrl}), you agree to be bound by these Terms and Conditions. These terms apply to all users of the site, including browsers, customers, and contributors. Please read them carefully before making a purchase.`,
  },
  {
    icon: ShoppingBag,
    title: '2. Product Specifications & Custom Crafts',
    content: `All our products, including floral bouquets, preserved floral cloches, and DIY craft kits, are individually handcrafted. Due to the artisanal nature of our creations:
• Minor variations in floral shade, arrangement, ribbon placement, or packaging may occur compared to catalog images.
• Fresh flowers are subject to seasonal availability. In rare cases of unavailability, equivalent or higher-grade flowers of matching aesthetics will be substituted.`,
  },
  {
    icon: Truck,
    title: '3. Pricing, No-Cancellation & Exchange/Replacement Policy',
    content: `All prices listed on ${SITE_CONFIG.siteName} are in Indian Rupees (₹) and inclusive of applicable taxes unless stated otherwise.
• Due to the handcrafted, customized, and perishable nature of our floral creations, orders CANNOT be cancelled once confirmed.
• As handcrafting, floral arrangement, and custom card preparation begin immediately upon order placement, no cancellations or cash refunds are accepted.
• Exchange & 100% Free Replacement is available if your order arrives damaged, defective, or incorrect. Notify our support within 24 hours with photos/unboxing video, and a free replacement will be dispatched after a genuine review.`,
  },
  {
    icon: AlertCircle,
    title: '4. Shipping & Delivery Terms',
    content: `Delivery timelines provided at checkout are estimates. While we partner with reliable express couriers to deliver on time:
• Deliveries may experience unexpected delays during peak festive seasons, severe weather, or transport disruptions.
• Ensure the recipient's phone number and delivery address are accurate. Failed delivery due to incorrect contact information is the buyer's responsibility.`,
  },
  {
    icon: Scale,
    title: '5. Intellectual Property Rights',
    content: `All content on this website — including brand name, logo, text, product photography, graphic design, and DIY kit guides — is the exclusive property of ${SITE_CONFIG.siteName} and protected by Indian copyright and intellectual property laws.`,
  },
  {
    icon: Mail,
    title: '6. Support & Inquiries',
    content: `For any legal or order-related queries, please reach out to us at ${SITE_CONFIG.contact.email} or call ${SITE_CONFIG.contact.phone}.`,
  },
];

export default function TermsAndConditionsPage() {
  return (
    <main className='bg-stone-50/40 min-h-screen'>
      <div className='max-container padding-container-sm max-w-4xl mx-auto space-y-8'>
        {/* Header Banner */}
        <div className='bg-white rounded-3xl border border-primary-100 p-8 sm:p-10 shadow-xs text-center space-y-4 relative overflow-hidden'>
          <div className='absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-secondary-50/60 blur-2xl pointer-events-none' />
          <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest'>
            <FileText className='w-3.5 h-3.5 text-secondary-400' /> Terms of Service
          </span>
          <h1 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
            Terms & Conditions
          </h1>
          <p className='text-xs sm:text-sm text-gray-500 font-medium max-w-xl mx-auto leading-relaxed'>
            Please review the terms and conditions governing your purchases and interactions with {SITE_CONFIG.siteName}.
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
          <Link href='/refund-policy' className='hover:text-primary-600 transition-colors'>
            Refund & Cancellation Policy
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
