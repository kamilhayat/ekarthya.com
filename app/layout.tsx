import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import AuthProvider from '@/components/providers/AuthProvider';
import QueryProvider from '@/providers/QueryProvider';

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serifFont = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Blossom & DIY Craft Co. | Aesthetic Flower Bouquets & Handmade Kits',
  description:
    'Order fresh botanical flower bouquets, preserved floral art, and handmade DIY kits with real-time order tracking.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang='en'
      className={`${sansFont.variable} ${serifFont.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className='font-sans antialiased selection:bg-[#D9777F] selection:text-white bg-[#FAF7F2] text-gray-900'
      >
        <AuthProvider>
          <QueryProvider>
            {children}
            <Toaster
              position='top-right'
              richColors
              closeButton
            />
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
