import { ArrowUpRight, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '@/constants/site-config';
import { FaInstagram, FaFacebookF, FaPinterestP } from 'react-icons/fa';

interface InstagramGalleryProps {
  products?: Array<{
    _id?: string;
    id?: string;
    title?: string;
    name?: string;
    images?: string[];
  }>;
}

const FALLBACK_POSTS = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
    title: 'Fresh Rose Bouquet',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
    title: 'Preserved Floral Dome',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
    title: 'Artisanal DIY Kit',
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
    title: 'Handmade Botanical Art',
  },
];

export default function InstagramGallery({ products = [] }: InstagramGalleryProps) {
  // Collect all valid images from all available products
  const allProductImages: Array<{ id: string; image: string; title: string }> = [];

  products.forEach((p, pIdx) => {
    if (Array.isArray(p.images) && p.images.length > 0) {
      p.images.forEach((img, imgIdx) => {
        if (img && typeof img === 'string') {
          allProductImages.push({
            id: `${p._id || p.id || pIdx}-${imgIdx}`,
            image: img,
            title: p.title || p.name || 'Ekarthya Handcrafted Floral Art',
          });
        }
      });
    }
  });

  // Randomly shuffle using Fisher-Yates and pick 4 random images
  const shuffled = [...allProductImages].sort(() => Math.random() - 0.5);

  const displayPosts =
    shuffled.length >= 4
      ? shuffled.slice(0, 4)
      : shuffled.length > 0
      ? [...shuffled, ...FALLBACK_POSTS].slice(0, 4)
      : FALLBACK_POSTS;

  return (
    <section className='max-container padding-container-sm space-y-8'>
      <div className='flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-primary-100/80 pb-6'>
        <div className='space-y-2 text-left max-w-xl'>
          <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
            <Sparkles className='w-3.5 h-3.5 text-primary-500' /> Connect With Ekarthya
          </span>
          <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
            Join Our Floral <span className='text-primary-500 italic'>Community</span>
          </h2>
          <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
            Discover daily handcrafted bouquet inspirations, DIY tutorials & behind-the-scenes on our social channels.
          </p>
        </div>

        {/* Multi-Social Channel Buttons */}
        <div className='flex items-center gap-2.5 flex-wrap'>
          {/* Instagram */}
          <a
            href={SITE_CONFIG.socialLinks.instagram}
            target='_blank'
            rel='noopener noreferrer'
            className='px-4 py-2.5 rounded-full bg-linear-to-r from-[#833ab4]/10 via-[#fd1d1d]/10 to-[#fcb045]/10 hover:from-[#833ab4] hover:via-[#fd1d1d] hover:to-[#fcb045] text-[#d62976] hover:text-white border border-pink-200 font-bold text-xs transition-all duration-300 shadow-2xs inline-flex items-center gap-2 group'
          >
            <FaInstagram className='w-4 h-4' />
            <span>Instagram</span>
            <ArrowUpRight className='w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform' />
          </a>

          {/* Pinterest */}
          <a
            href={SITE_CONFIG.socialLinks.pinterest}
            target='_blank'
            rel='noopener noreferrer'
            className='px-4 py-2.5 rounded-full bg-red-50 hover:bg-[#E60023] text-[#E60023] hover:text-white border border-red-200 font-bold text-xs transition-all duration-300 shadow-2xs inline-flex items-center gap-2 group'
          >
            <FaPinterestP className='w-4 h-4' />
            <span>Pinterest</span>
            <ArrowUpRight className='w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform' />
          </a>

          {/* Facebook */}
          <a
            href={SITE_CONFIG.socialLinks.facebook}
            target='_blank'
            rel='noopener noreferrer'
            className='px-4 py-2.5 rounded-full bg-blue-50 hover:bg-[#1877F2] text-[#1877F2] hover:text-white border border-blue-200 font-bold text-xs transition-all duration-300 shadow-2xs inline-flex items-center gap-2 group'
          >
            <FaFacebookF className='w-3.5 h-3.5' />
            <span>Facebook</span>
            <ArrowUpRight className='w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform' />
          </a>
        </div>
      </div>

      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        {displayPosts.map((post, idx) => {
          // Rotate target social link across cards
          const socialChannels = [
            { link: SITE_CONFIG.socialLinks.instagram, name: 'Instagram', icon: FaInstagram, tag: '@ekarthya_' },
            { link: SITE_CONFIG.socialLinks.pinterest, name: 'Pinterest', icon: FaPinterestP, tag: 'Pin on Pinterest' },
            { link: SITE_CONFIG.socialLinks.facebook, name: 'Facebook', icon: FaFacebookF, tag: 'Follow on Facebook' },
            { link: SITE_CONFIG.socialLinks.instagram, name: 'Instagram', icon: FaInstagram, tag: '#EkarthyaCrafts' },
          ];
          const channel = socialChannels[idx % socialChannels.length];
          const Icon = channel.icon;

          return (
            <a
              key={post.id}
              href={channel.link}
              target='_blank'
              rel='noopener noreferrer'
              className='group relative rounded-3xl overflow-hidden h-52 sm:h-64 border border-gray-100 shadow-2xs hover:shadow-xl transition-all duration-500 block bg-gray-50'
            >
              <img
                src={post.image}
                alt={post.title}
                className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out'
              />
              <div className='absolute inset-0 bg-black/45 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10'>
                <div className='w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mb-2 group-hover:scale-110 transition-transform'>
                  <Icon className='w-5 h-5 text-white' />
                </div>
                <span className='font-serif text-xs font-bold truncate max-w-full px-2'>
                  {post.title}
                </span>
                <span className='text-[10px] text-pink-200 mt-1 font-semibold'>
                  {channel.tag}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
