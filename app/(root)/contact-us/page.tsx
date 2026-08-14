import { Metadata } from 'next';
import ContactHero from './ContactHero';
import ContactInfo from './ContactInfo';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us — Ekarthya | Handmade & DIY Crafts',
  description:
    'Get in touch with Ekarthya for order enquiries, custom bouquet requests, corporate gifting, or any general questions. We reply within 24 hours.',
  keywords: [
    'Contact Ekarthya',
    'Ekarthya Customer Support',
    'Custom Flower Order',
    'Corporate Gifting Enquiry',
    'Craft Kit Support',
  ],
  alternates: {
    canonical: 'https://ekarthya.com/contact-us',
  },
};

export default function ContactUsPage() {
  return (
    <main className='bg-stone-50/40 min-h-screen'>
      <ContactHero />

      <div className='max-container padding-container-sm'>
        <div className='grid grid-cols-1 lg:grid-cols-5 gap-8 items-start'>
          <div className='lg:col-span-2'>
            <ContactInfo />
          </div>
          <div className='lg:col-span-3 bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden'>
            <div className='flex items-center gap-3 px-6 py-5 border-b border-gray-100 bg-gray-50/60'>
              <div className='w-8 h-8 rounded-xl bg-primary-50 flex items-center justify-center'>
                <span className='text-primary-500 text-sm'>✉</span>
              </div>
              <div>
                <h2 className='font-serif text-sm font-bold text-gray-800'>Send Us a Message</h2>
                <p className='text-[10px] text-gray-400 font-medium'>We'll reply within 24 hours</p>
              </div>
            </div>
            <div className='p-6 sm:p-8'>
              <ContactForm />
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
