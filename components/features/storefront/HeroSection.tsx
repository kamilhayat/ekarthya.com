import Image from 'next/image';
import { Sparkles, ArrowRight } from 'lucide-react';

const HeroSection = () => {
  return (
    <div className='relative w-full overflow-hidden'>
      {/* Desktop View with Center Text Overlay */}
      <div className='relative w-full h-130 lg:h-155 hidden md:block'>
        <Image
          src='/hero-05.png'
          alt='Hero'
          fill
          sizes='100vw'
          className='object-cover'
          priority
        />
        {/* Balanced Contrast Overlay */}
        <div className='absolute inset-0 bg-black/20' />
        <div className='absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/20' />

        {/* Desktop Center Text Overlay */}
        <div className='absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6 z-10 space-y-4 max-w-4xl mx-auto'>
          <span className='px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-widest text-[#FAF7F2] border border-white/30 shadow-md inline-flex items-center gap-1.5'>
            <Sparkles className='w-3.5 h-3.5 text-[#D4AF37]' /> Handcrafted With Love
          </span>

          <h1 className='font-serif text-4xl lg:text-6xl font-bold leading-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]'>
            Fresh Botanical Bouquets & <br />
            <span className='text-[#FF9EAA] font-semibold italic'>Handmade Memories</span>
          </h1>

          <p className='text-base lg:text-lg text-gray-100/90 leading-relaxed font-normal max-w-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'>
            Discover handpicked fresh blooms, luxury preserved floral cloches, and artisanal DIY craft kits designed to make every celebration unforgettable.
          </p>

          <div className='pt-3 flex items-center gap-4'>
            <a
              href='#catalog'
              className='px-8 py-3.5 rounded-full bg-[#0F382C] hover:bg-[#1E5041] text-white font-bold text-sm shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2 border border-white/20'
            >
              <span>Explore Botanical Collection</span>
              <ArrowRight className='w-4 h-4 text-[#D4AF37]' />
            </a>
          </div>
        </div>
      </div>

      {/* Mobile View */}
      <div className='relative w-full h-137.5 sm:h-150 block md:hidden'>
        <Image
          src='/hero-mobile.png'
          alt='Hero'
          fill
          sizes='100vw'
          className='object-cover'
          priority
        />
        <div className='absolute inset-0 bg-black/30' />
        <div className='absolute inset-0 bg-linear-to-b from-black/45 via-black/20 to-transparent' />

        {/* Mobile Overlay Content */}
        <div className='absolute inset-x-0 top-8 px-6 flex flex-col justify-start text-white space-y-3.5 text-center items-center z-10'>
          <span className='px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-[#FAF7F2] border border-white/30 shadow-sm'>
            Handcrafted With Love
          </span>
          <h1 className='font-serif text-3xl sm:text-4xl font-extrabold leading-snug text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'>
            Fresh Floral Beauty & <span className='text-[#FF9EAA]'>Handmade Memories</span>
          </h1>
          <div className='flex items-center gap-3 w-full max-w-xs justify-center my-4'>
            <div className='h-px bg-white/60 flex-1' />
            <span className='italic text-5xl normal font-medium text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap tracking-tighter' style={{ fontFamily: 'cursive, "Playfair Display", serif' }}>
              Made for Every Moment
            </span>
            <div className='h-px bg-white/60 flex-1' />
          </div>
          <p className='text-sm sm:text-base text-gray-100 leading-relaxed font-medium max-w-md'>
            Discover handpicked fresh blooms, luxury preserved floral cloches, and artisanal DIY craft kits crafted with love for every special celebration.
          </p>
          <div className='pt-1'>
            <a
              href='#catalog'
              className='px-6 py-2.5 rounded-full bg-[#0F382C] text-[#FAF7F2] font-bold text-base shadow-md transition-all active:scale-95 inline-block'
            >
              Explore Collection
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
