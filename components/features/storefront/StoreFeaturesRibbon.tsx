import { Truck, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';

const FEATURES = [
  {
    icon: Truck,
    accent: 'from-primary-400 to-primary-600',
    bg: 'bg-primary-50',
    border: 'border-primary-100',
    text: 'text-primary-600',
    stat: 'Same Day',
    title: 'Express Delivery',
    desc: 'Fresh bouquets delivered across metro cities on the very same day.',
  },
  {
    icon: HeartHandshake,
    accent: 'from-secondary-400 to-secondary-600',
    bg: 'bg-secondary-50',
    border: 'border-secondary-100',
    text: 'text-secondary-600',
    stat: '100% Artisan',
    title: 'Handmade With Care',
    desc: 'Every bouquet & DIY kit individually crafted by skilled artisans.',
  },
  {
    icon: ShieldCheck,
    accent: 'from-emerald-400 to-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    text: 'text-emerald-600',
    stat: '3 Year Bloom',
    title: 'Quality Guaranteed',
    desc: 'Preserved blooms last up to 3 years — no water, no maintenance.',
  },
] as const;

export default function StoreFeaturesRibbon() {
  return (
    <section className='max-container padding-container-sm'>
      <div className='relative overflow-hidden rounded-3xl bg-white border border-primary-100/80 shadow-sm'>
        <div
          className='absolute inset-0 pointer-events-none opacity-[0.03]'
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #c084a0 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className='relative z-10 grid grid-cols-1 md:grid-cols-3'>
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className={`group flex flex-col gap-4 p-7 sm:p-8 transition-colors duration-300 hover:bg-stone-50/70 ${i < FEATURES.length - 1
                    ? 'border-b md:border-b-0 md:border-r border-primary-100/60'
                    : ''
                  }`}
              >
                <div className='flex items-center gap-4'>
                  <div
                    className={`relative w-13 h-13 rounded-2xl ${f.bg} ${f.border} border flex items-center justify-center shrink-0 shadow-xs group-hover:shadow-sm transition-shadow`}
                  >
                    <Icon className={`w-5.5 h-5.5 ${f.text}`} />
                    <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full bg-linear-to-br ${f.accent} shadow-sm`} />
                  </div>

                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${f.bg} ${f.text} ${f.border} border`}
                  >
                    {f.stat}
                  </span>
                </div>

                <div className='space-y-1 text-left'>
                  <h4 className='font-serif text-base font-bold text-gray-900 leading-snug'>
                    {f.title}
                  </h4>
                  <p className='text-xs text-gray-500 font-medium leading-relaxed'>
                    {f.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className='relative z-10 border-t border-primary-100/60 px-8 py-3 flex items-center justify-center gap-2'>
          <Sparkles className='w-3 h-3 text-primary-400' />
          <span className='text-[10px] font-extrabold uppercase tracking-widest text-gray-400'>
            Trusted by thousands of happy customers across India
          </span>
          <Sparkles className='w-3 h-3 text-primary-400' />
        </div>
      </div>
    </section>
  );
}
