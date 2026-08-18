import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import AuthProvider from '@/components/providers/AuthProvider';
import QueryProvider from '@/providers/QueryProvider';

const sansFont = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const serifFont = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ekarthya | Handmade & DIY Crafts | Aesthetic Flower Bouquets',
  description:
    'Discover Ekarthya: Premium handcrafted floral bouquets, preserved botanical art, and artisanal handmade DIY craft kits.',
  verification: {
    google: '7uNxhsmlOtPGFAn-Qpab8sFiicXIZIMuacs7rTDUSZM',
  },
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
        className='font-sans antialiased selection:bg-[#D9777F] selection:text-white bg-[#FAF7F2] text-gray-900 font-normal tracking-tight'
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

        {/* Google Analytics (gtag.js) */}
        <Script
          src='https://www.googletagmanager.com/gtag/js?id=G-86E3YY6LJY'
          strategy='afterInteractive'
        />
        <Script id='google-analytics' strategy='afterInteractive'>
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-86E3YY6LJY');
          `}
        </Script>
      </body>
    </html>
  );
}
