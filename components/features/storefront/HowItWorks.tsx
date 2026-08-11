'use client';

import { Sparkles, Flower2, Heart, Gift, Truck } from 'lucide-react';

const STEPS = [
  {
    stepNumber: '01',
    title: 'Pick Your Botanical Love',
    description:
      'Choose from fresh flower bouquets, preserved floral cloches, or handmade DIY craft kits from our curated collection.',
    icon: Flower2,
    badgeColor: 'bg-primary-50 text-primary-500 border-primary-100',
  },
  {
    stepNumber: '02',
    title: 'Handcrafted & Personalized',
    description:
      'Our skilled artisans hand-arrange your order with personalized gift notes and custom ribbon wrapping.',
    icon: Gift,
    badgeColor: 'bg-secondary-50 text-secondary-500 border-secondary-100',
  },
  {
    stepNumber: '03',
    title: 'Express Delivery To Doorstep',
    description:
      'Safe, temperature-controlled delivery to ensure your blooms arrive fresh and ready to bring pure joy.',
    icon: Truck,
    badgeColor: 'bg-primary-50 text-primary-500 border-primary-100',
  },
];

export default function HowItWorks() {
  return (
    <section className='max-container padding-container-sm space-y-10'>
      {/* Section Header */}
      <div className='text-center space-y-3 max-w-xl mx-auto'>
        <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
          <Sparkles className='w-3.5 h-3.5 text-secondary-500' /> Simple & Seamless Process
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
          How Ekarthya <span className='text-primary-500 italic'>Works</span>
        </h2>
        <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
          From artisanal selection to doorstep delivery — crafted with care for every celebration.
        </p>
      </div>

      {/* 3-Step Process Cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 relative'>
        {STEPS.map((step, idx) => {
          const Icon = step.icon;

          return (
            <div
              key={step.stepNumber}
              className='relative p-8 rounded-3xl bg-white border border-primary-100/80 shadow-2xs hover:shadow-xl hover:border-primary-200 transition-all duration-300 flex flex-col justify-between space-y-6 group'
            >
              {/* Step Top Bar */}
              <div className='flex items-center justify-between'>
                <div
                  className={`w-12 h-12 rounded-2xl ${step.badgeColor} border flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform`}
                >
                  <Icon className='w-6 h-6' />
                </div>
                <span className='font-serif text-3xl font-extrabold text-primary-200/80 group-hover:text-primary-400 transition-colors'>
                  {step.stepNumber}
                </span>
              </div>

              {/* Step Content */}
              <div className='space-y-2 text-left'>
                <h3 className='font-serif text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors'>
                  {step.title}
                </h3>
                <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
