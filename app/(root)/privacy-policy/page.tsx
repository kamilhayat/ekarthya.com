import { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Lock, Eye, FileText, Database, UserCheck, Bell, Mail } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_CONFIG.siteName}`,
  description: `Privacy Policy for ${SITE_CONFIG.siteName}. Learn how we collect, use, and protect your personal information.`,
  keywords: [
    'Privacy Policy',
    'Ekarthya Privacy',
    'Data Protection',
    'Customer Security',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.domainUrl}/privacy-policy`,
  },
};

const SECTIONS = [
  {
    icon: Database,
    title: '1. Information We Collect',
    content: `When you visit ${SITE_CONFIG.siteName}, place an order, or create an account, we collect personal details necessary to fulfill your request. This includes your full name, shipping and billing address, email address, phone number, and order history. We do not store sensitive payment card numbers on our servers.`,
  },
  {
    icon: UserCheck,
    title: '2. How We Use Your Information',
    content: `We use your information to:
• Process, pack, and deliver your orders accurately.
• Send order confirmations, tracking details, and customer support updates.
• Improve our product catalog, user experience, and website functionality.
• Send promotional communications or newsletters if you have opted in (you can unsubscribe anytime).`,
  },
  {
    icon: Lock,
    title: '3. Data Security & Storage',
    content: `Your privacy and security are paramount. We implement industry-standard technical, encryption, and administrative safeguards to protect your personal data against unauthorized access, alteration, disclosure, or destruction.`,
  },
  {
    icon: Eye,
    title: '4. Third-Party Services & Cookies',
    content: `We do not sell, trade, or rent your personal information to third parties. We share data only with trusted service partners (such as courier/logistics partners and secure payment processing services) strictly to complete your transactions. We use essential cookies to maintain cart sessions and provide a smooth shopping experience.`,
  },
  {
    icon: Bell,
    title: '5. Your Rights',
    content: `You have the right to access, update, or request deletion of your personal data stored with us at any time. You can update your account information directly from your Account Profile or contact us to request data removal.`,
  },
  {
    icon: Mail,
    title: '6. Contact Us Regarding Privacy',
    content: `If you have questions, concerns, or requests regarding this Privacy Policy, please contact our support team at ${SITE_CONFIG.contact.email} or call us at ${SITE_CONFIG.contact.phone}.`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className='bg-stone-50/40 min-h-screen'>
      <div className='max-container padding-container-sm max-w-4xl mx-auto space-y-8'>
        <div className='bg-white rounded-3xl border border-primary-100 p-8 sm:p-10 shadow-xs text-center space-y-4 relative overflow-hidden'>
          <div className='absolute -right-8 -top-8 w-36 h-36 rounded-full bg-primary-50/60 blur-2xl pointer-events-none' />
          <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest'>
            <ShieldCheck className='w-3.5 h-3.5 text-secondary-400' /> Legal & Transparency
          </span>
          <h1 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
            Privacy Policy
          </h1>
          <p className='text-xs sm:text-sm text-gray-500 font-medium max-w-xl mx-auto leading-relaxed'>
            Last updated: August 2026. At {SITE_CONFIG.siteName}, we are committed to keeping your personal data safe, transparent, and secure.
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
          <Link href='/terms-and-conditions' className='hover:text-primary-600 transition-colors'>
            Terms & Conditions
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
