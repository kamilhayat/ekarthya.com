'use client';

import { Star, Quote, Heart, CheckCircle2 } from 'lucide-react';

const REVIEWS = [
  {
    id: 1,
    name: 'Ananya Sharma',
    city: 'New Delhi',
    rating: 5,
    comment:
      'The preserved floral cloche is breathtaking! It arrived in pristine condition and looks so luxurious on my side table. Ekarthya’s craftsmanship is unmatched.',
    date: '2 days ago',
    verified: true,
  },
  {
    id: 2,
    name: 'Rohan Malhotra',
    city: 'Mumbai',
    rating: 5,
    comment:
      'Ordered the DIY Botanical Frame Kit for my anniversary. My wife and I loved assembling it together. High quality materials and super clear instructions!',
    date: '1 week ago',
    verified: true,
  },
  {
    id: 3,
    name: 'Priya Nair',
    city: 'Bengaluru',
    rating: 5,
    comment:
      'Fresh roses bouquet was delivered right on time in Bangalore. Smelled divine and stayed fresh for over a week. Will definitely order again!',
    date: '2 weeks ago',
    verified: true,
  },
];

export default function CustomerReviews() {
  return (
    <section className='max-container padding-container-sm space-y-8'>
      <div className='text-center space-y-2 max-w-xl mx-auto'>
        <span className='px-3.5 py-1 rounded-full bg-primary-50 text-primary-500 text-[10px] font-extrabold uppercase tracking-widest border border-primary-100 inline-flex items-center gap-1.5 shadow-2xs'>
          <Heart className='w-3.5 h-3.5 fill-primary-500 text-primary-500' /> Loved By Botanical Enthusiasts
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
          Love Notes From <span className='text-primary-500 italic'>Our Customers</span>
        </h2>
        <p className='text-xs sm:text-sm text-gray-500 font-medium leading-relaxed'>
          Real experiences from people who celebrated their special moments with Ekarthya.
        </p>
      </div>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 pt-2'>
        {REVIEWS.map((rev) => (
          <div
            key={rev.id}
            className='p-6 rounded-3xl bg-white border border-primary-100/80 shadow-2xs hover:shadow-xl hover:border-primary-200 transition-all duration-300 flex flex-col justify-between space-y-4 group'
          >
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-1 text-secondary-500'>
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className='w-4 h-4 fill-secondary-500 text-secondary-500' />
                  ))}
                </div>
                <Quote className='w-6 h-6 text-primary-200 group-hover:text-primary-400 transition-colors' />
              </div>
              <p className='text-xs sm:text-sm text-gray-600 font-medium leading-relaxed italic'>
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
            <div className='pt-3 border-t border-gray-100 flex items-center justify-between'>
              <div>
                <h4 className='font-bold text-xs text-gray-900 flex items-center gap-1.5'>
                  {rev.name}
                  {/* {rev.verified && (
                    <CheckCircle2 className='w-3.5 h-3.5 text-emerald-500 inline' title='Verified Buyer' />
                  )} */}
                </h4>
                <span className='text-[10px] text-gray-400 font-medium'>{rev.city}</span>
              </div>
              <span className='text-[10px] text-gray-400 font-medium'>{rev.date}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
