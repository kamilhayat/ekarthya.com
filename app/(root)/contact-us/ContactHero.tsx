import { Sparkles } from 'lucide-react';

export default function ContactHero() {
  return (
    <section className='relative overflow-hidden bg-linear-to-b from-primary-50/70 via-stone-50/40 to-white border-b border-primary-100/60'>
      <div
        className='absolute inset-0 opacity-[0.04] pointer-events-none'
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #c084a0 1px, transparent 0)', backgroundSize: '28px 28px' }}
      />
      <div className='max-container padding-container-sm relative z-10 py-14 sm:py-20 text-center space-y-5'>
        <span className='inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest shadow-xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-400' /> Get In Touch
        </span>
        <h1 className='font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight max-w-3xl mx-auto'>
          We'd Love to <span className='text-primary-500 italic'>Hear</span>{' '}
          From <span className='text-secondary-400 italic'>You</span>
        </h1>
        <p className='text-sm sm:text-base text-gray-500 font-medium leading-relaxed max-w-xl mx-auto'>
          Have a question about an order, a custom bouquet request, or just want to say hello?
          Drop us a message and we'll respond within 24 hours.
        </p>
      </div>
    </section>
  );
}
