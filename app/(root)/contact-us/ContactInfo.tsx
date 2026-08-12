import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';

const INFO = [
  {
    icon: Mail,
    label: 'Email Us',
    value: SITE_CONFIG.contact.email,
    sub: 'We reply within 24 hours',
    accent: 'bg-primary-50 text-primary-500 border-primary-100',
  },
  {
    icon: Phone,
    label: 'Call Us',
    value: SITE_CONFIG.contact.phone,
    sub: 'Mon – Sat, 10 AM – 7 PM',
    accent: 'bg-secondary-50 text-secondary-400 border-secondary-100',
  },
  {
    icon: MapPin,
    label: 'Our Studio',
    value: SITE_CONFIG.contact.address || 'New Delhi, India',
    sub: 'Visit by appointment only',
    accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: Clock,
    label: 'Working Hours',
    value: 'Mon – Sat',
    sub: '10:00 AM to 7:00 PM IST',
    accent: 'bg-amber-50 text-amber-600 border-amber-100',
  },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: SITE_CONFIG.socialLinks.instagram },
  { label: 'Pinterest', href: SITE_CONFIG.socialLinks.pinterest },
  { label: 'Facebook',  href: SITE_CONFIG.socialLinks.facebook },
];

export default function ContactInfo() {
  return (
    <div className='space-y-4'>
      <div>
        <h2 className='font-serif text-2xl font-bold text-gray-900'>Contact Details</h2>
        <p className='text-xs text-primary-500 font-semibold mt-0.5'>{SITE_CONFIG.siteName}</p>
      </div>
      <p className='text-sm text-gray-500 font-medium leading-relaxed'>
        Reach us through any of the channels below. We're always happy to help with orders,
        custom requests, or general queries.
      </p>

      <div className='space-y-3 pt-2'>
        {INFO.map(({ icon: Icon, label, value, sub, accent }) => (
          <div
            key={label}
            className='flex items-start gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-sm transition-shadow'
          >
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${accent}`}>
              <Icon className='w-5 h-5' />
            </div>
            <div>
              <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider'>{label}</p>
              <p className='font-bold text-gray-800 text-sm mt-0.5'>{value}</p>
              <p className='text-xs text-gray-400 font-medium'>{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Social links */}
      <div className='pt-2 space-y-2'>
        <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider'>Follow Us</p>
        <div className='flex flex-wrap gap-3'>
          {SOCIAL_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target='_blank'
              rel='noopener noreferrer'
              className='px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-600 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600 transition-all'
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
