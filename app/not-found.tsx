import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartToast from '@/components/features/cart/CartToast';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import NotFoundContent from '@/components/misc/NotFoundContent';

export default function NotFound() {
  return (
    <div className='flex flex-col justify-between pb-24 md:pb-0'>
      <Navbar />
      <main className='flex-1'>
        <NotFoundContent />
      </main>
      <Footer />
      <CartToast />
      <MobileBottomNav />
    </div>
  );
}
