import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartToast from '@/components/features/cart/CartToast';
import MobileBottomNav from '@/components/layout/MobileBottomNav';

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='min-h-screen flex flex-col justify-between pb-24 md:pb-0'>
      <Navbar />
      <main className='flex-1'>{children}</main>
      <Footer />
      <CartToast />
      <MobileBottomNav />
    </div>
  );
}
