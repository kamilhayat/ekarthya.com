import { Flower2, Heart, Sparkles } from 'lucide-react';

const HIGHLIGHTS = [
  'Established in 2021, New Delhi',
  'Specialise in preserved & fresh florals',
  'Nationwide delivery across India',
  'Custom bouquets & corporate gifting',
  'Eco-conscious packaging always',
];

export default function AboutStory() {
  return (
    <section className='max-container padding-container-sm'>
      <div className='bg-white rounded-3xl border border-primary-100/70 shadow-xs overflow-hidden'>
        <div className='grid grid-cols-1 lg:grid-cols-2'>
          {/* Text */}
          <div className='p-8 sm:p-10 space-y-5 flex flex-col justify-center'>
            <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest self-start'>
              <Heart className='w-3 h-3 text-secondary-400' /> Who We Are
            </span>
            <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-snug'>
              A Studio Born from a{' '}
              <span className='text-primary-500 italic'>Love of Flowers</span>
            </h2>
            <div className='space-y-3 text-sm text-gray-500 font-medium leading-relaxed'>
              <p>
                Ekarthya was born in 2021 from a single idea — that beautiful, artisanal floral
                arrangements should be accessible to everyone, not just for grand occasions.
              </p>
              <p>
                What started as a home studio with a few preserved roses and satin ribbons has
                grown into a thriving craft brand, serving thousands of customers across India
                with bouquets, cloches, and beginner-friendly DIY kits.
              </p>
              <p>
                We believe every gift should feel personal. That's why every item we create is
                assembled by hand — no two pieces are ever exactly the same.
              </p>
            </div>
          </div>

          <div className='relative bg-linear-to-br from-primary-600 to-primary-700 p-8 sm:p-10 flex flex-col justify-center min-h-64'>
            <div className='absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[20px_20px] pointer-events-none' />
            <div className='absolute top-4 right-4 opacity-20'>
              <Flower2 className='w-24 h-24 text-white' />
            </div>
            <div className='relative z-10 space-y-4 text-white'>
              {HIGHLIGHTS.map((point) => (
                <div key={point} className='flex items-start gap-3 text-sm font-medium text-primary-100'>
                  <span className='w-5 h-5 rounded-full bg-secondary-300 text-primary-700 flex items-center justify-center shrink-0 mt-0.5'>
                    <Sparkles className='w-3 h-3' />
                  </span>
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
