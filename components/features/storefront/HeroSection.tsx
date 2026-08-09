import Image from 'next/image';

const HeroSection = () => {
  return (
    <div className='relative w-full overflow-hidden'>
      {/* Desktop View */}
      <div className='relative w-full h-full hidden md:block'>
        <Image
          src='/hero-05.png'
          alt='Hero'
          width={1920}
          height={700}
          className='object-cover'
          priority
        />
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
