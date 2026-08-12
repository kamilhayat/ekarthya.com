import { Heart, ShieldCheck, Truck, Award, Star } from 'lucide-react';

const VALUES = [
  {
    icon: Heart,
    title: 'Made With Love',
    desc: 'Every bouquet, cloche, and DIY kit is assembled by hand — no machines, no shortcuts. Just care, creativity, and craft.',
    accent: 'bg-secondary-50 text-secondary-400 border-secondary-100',
  },
  {
    icon: ShieldCheck,
    title: 'Premium Quality',
    desc: 'We source only the finest preserved florals, satin ribbons, and craft materials so every product lasts and impresses.',
    accent: 'bg-primary-50 text-primary-500 border-primary-100',
  },
  {
    icon: Truck,
    title: 'Express Delivery',
    desc: 'Fresh bouquets delivered same-day across metro cities. Preserved pieces ship carefully packed within 24 hours.',
    accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: Award,
    title: 'Artisan Crafted',
    desc: 'Our team of skilled artisans brings years of floral design experience to each creation — every piece is a work of art.',
    accent: 'bg-amber-50 text-amber-600 border-amber-100',
  },
];

export default function AboutValues() {
  return (
    <section className='max-container padding-container-sm '>
      <div className='text-center space-y-3'>
        <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest'>
          <Star className='w-3.5 h-3.5 text-secondary-400' /> What We Stand For
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-4'>
          Our Core <span className='text-primary-500 italic'>Values</span>
        </h2>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        {VALUES.map(({ icon: Icon, title, desc, accent }) => (
          <div
            key={title}
            className='bg-white rounded-2xl border border-gray-100 p-6 shadow-xs hover:shadow-sm transition-shadow space-y-4'
          >
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${accent}`}>
              <Icon className='w-5 h-5' />
            </div>
            <div className='space-y-1.5'>
              <h3 className='font-serif text-base font-bold text-gray-900'>{title}</h3>
              <p className='text-xs text-gray-500 font-medium leading-relaxed'>{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
