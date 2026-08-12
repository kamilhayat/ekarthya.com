import { Flower2, Heart, Star, Users } from 'lucide-react';

const STATS = [
  { value: '2,000+', label: 'Happy Customers', icon: Users },
  { value: '500+', label: 'Unique Products', icon: Flower2 },
  { value: '4.9★', label: 'Average Rating', icon: Star },
  { value: '100%', label: 'Handcrafted', icon: Heart },
];

export default function AboutStats() {
  return (
    <section className='max-container padding-container-sm'>
      <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
        {STATS.map(({ value, label, icon: Icon }) => (
          <div
            key={label}
            className='bg-white rounded-2xl border border-primary-100/70 p-5 text-center shadow-xs hover:shadow-sm transition-shadow'
          >
            <div className='w-10 h-10 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center mx-auto mb-3'>
              <Icon className='w-5 h-5' />
            </div>
            <p className='font-serif text-2xl font-bold text-gray-900 leading-none'>{value}</p>
            <p className='text-xs text-gray-400 font-medium mt-1'>{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
