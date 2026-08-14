import { Metadata } from 'next';
import AboutHero from './AboutHero';
import AboutStats from './AboutStats';
import AboutStory from './AboutStory';
import AboutValues from './AboutValues';
import AboutTeam from './AboutTeam';
import AboutCTA from './AboutCTA';

export const metadata: Metadata = {
  title: 'About Us — Ekarthya | Handmade & DIY Crafts',
  description:
    'Learn about Ekarthya — our story, mission, and the passionate artisans behind every handcrafted bouquet and DIY kit we create.',
  keywords: [
    'About Ekarthya',
    'Ekarthya Story',
    'Handmade Flower Artisans',
    'DIY Craft Creators India',
    'Botanical Studio Delhi',
  ],
  alternates: {
    canonical: 'https://ekarthya.com/about-us',
  },
};

export default function AboutUsPage() {
  return (
    <main className='bg-stone-50/40 min-h-screen'>
      <AboutHero />
      <AboutStats />
      <AboutStory />
      <AboutValues />
      {/* <AboutTeam /> */}
      <AboutCTA />
    </main>
  );
}
