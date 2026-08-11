import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';
import { FaInstagram } from 'react-icons/fa';

const INSTAGRAM_POSTS = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
    title: 'Fresh Rose Bouquet',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
    title: 'Preserved Floral Dome',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
    title: 'Artisanal DIY Kit',
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
    title: 'Handmade Botanical Art',
  },
];

export default function InstagramGallery() {
  return (
    <section className='max-container padding-container-sm space-y-8'>
      <div className='flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-primary-100/80 pb-6'>
        <div className='space-y-2 text-left'>
          <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
            <FaInstagram className='w-3.5 h-3.5 text-primary-500' /> Join Our Instagram Community
          </span>
          <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
            Follow Us <span className='text-primary-500 italic'>@ekarthya_</span>
          </h2>
          <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
            Tag #EkarthyaCrafts on Instagram to get featured on our official store wall.
          </p>
        </div>

        <a
          href={SITE_CONFIG.socialLinks.instagram}
          target='_blank'
          rel='noopener noreferrer'
          className='px-5 py-2.5 rounded-full bg-primary-50 hover:bg-primary-500 text-primary-600 hover:text-white border border-primary-100 font-bold text-xs transition-all duration-300 shadow-2xs inline-flex items-center gap-2 shrink-0 group'
        >
          <FaInstagram className='w-4 h-4' />
          <span>Follow @ekarthya_</span>
          <ArrowUpRight className='w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform' />
        </a>
      </div>
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        {INSTAGRAM_POSTS.map((post) => (
          <a
            key={post.id}
            href={SITE_CONFIG.socialLinks.instagram}
            target='_blank'
            rel='noopener noreferrer'
            className='group relative rounded-3xl overflow-hidden h-52 sm:h-64 border border-gray-100 shadow-2xs hover:shadow-xl transition-all duration-500 block bg-gray-50'
          >
            <img
              src={post.image}
              alt={post.title}
              className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out'
            />
            <div className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10'>
              <FaInstagram className='w-8 h-8 text-white mb-1 transition-transform group-hover:scale-110' />
              <span className='font-serif text-xs font-bold truncate max-w-full'>
                {post.title}
              </span>
              <span className='text-[10px] text-gray-200 mt-1 font-medium'>
                #EkarthyaCrafts
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
