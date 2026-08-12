import { Flower2, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AboutHero() {
  return (
    <section className='relative overflow-hidden bg-linear-to-b from-primary-50/70 via-stone-50/40 to-white border-b border-primary-100/60'>
      <div
        className='absolute inset-0 opacity-[0.04] pointer-events-none'
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #c084a0 1px, transparent 0)', backgroundSize: '28px 28px' }}
      />
      <div className='max-container padding-container-sm relative z-10 text-center'>
        <span className='inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest shadow-xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-400' /> Our Story
        </span>

        <h1 className='font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight max-w-3xl mx-auto'>
          Crafted with <span className='text-primary-500 italic'>Passion</span>,<br />
          Delivered with <span className='text-secondary-400 italic'>Love</span>
        </h1>

        <p className='text-sm sm:text-base text-gray-500 font-medium leading-relaxed max-w-2xl mx-auto'>
          Ekarthya is a small, passionate studio dedicated to handcrafted floral arrangements,
          preserved botanical cloches, and DIY craft kits — each one made with intention and care.
        </p>

        <div className='flex flex-wrap items-center justify-center gap-3 pt-2'>
          <Link
            href='/products'
            className='px-6 py-3 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition-all shadow-sm flex items-center gap-2'
          >
            <Flower2 className='w-4 h-4' /> Shop Our Collection
          </Link>
          <Link
            href='/categories'
            className='px-6 py-3 rounded-2xl bg-white border border-primary-200 text-primary-600 text-sm font-bold hover:bg-primary-50 transition-all shadow-xs'
          >
            Browse Categories
          </Link>
        </div>
      </div>
    </section>
  );
}
