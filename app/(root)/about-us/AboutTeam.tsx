import { Users } from 'lucide-react';

const TEAM = [
  {
    name: 'Shivangi',
    role: 'Founder & Head Florist',
    initials: 'S',
    color: 'bg-primary-500',
    bio: 'A passionate floral designer with 7+ years of experience, Shivangi founded Ekarthya to bring artisanal bouquets to every doorstep.',
  },
  {
    name: 'Riya',
    role: 'DIY Kit Curator',
    initials: 'R',
    color: 'bg-secondary-400',
    bio: 'Riya designs all our DIY craft kits — making it easy and fun for anyone to create their own floral masterpiece at home.',
  },
  {
    name: 'Priya',
    role: 'Packaging & Quality',
    initials: 'P',
    color: 'bg-emerald-500',
    bio: 'Priya ensures every order leaves our studio perfectly packed — beautiful, secure, and ready to delight the recipient.',
  },
];

export default function AboutTeam() {
  return (
    <section className='max-container padding-container-sm py-8 space-y-6'>
      <div className='text-center space-y-2'>
        <span className='inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-[10px] font-extrabold uppercase tracking-widest'>
          <Users className='w-3.5 h-3.5 text-secondary-400' /> The People
        </span>
        <h2 className='font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight'>
          Meet the <span className='text-secondary-400 italic'>Artisans</span>
        </h2>
        <p className='text-xs sm:text-sm text-gray-400 font-medium max-w-xl mx-auto'>
          The small but mighty team behind every petal, ribbon, and lovingly packed box.
        </p>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
        {TEAM.map(({ name, role, initials, color, bio }) => (
          <div
            key={name}
            className='bg-white rounded-3xl border border-gray-100 shadow-xs hover:shadow-md transition-shadow p-7 flex flex-col items-center text-center gap-4'
          >
            <div className={`w-20 h-20 rounded-2xl ${color} text-white font-serif font-extrabold text-3xl flex items-center justify-center shadow-md`}>
              {initials}
            </div>
            <div className='space-y-1'>
              <h3 className='font-serif text-lg font-bold text-gray-900'>{name}</h3>
              <p className='text-[11px] font-bold uppercase tracking-widest text-primary-500'>{role}</p>
            </div>
            <p className='text-xs text-gray-500 font-medium leading-relaxed'>{bio}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
