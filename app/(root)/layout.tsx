import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartToast from '@/components/features/cart/CartToast';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import MaintenanceMode from '@/components/misc/MaintenanceMode';
import FloatingWhatsApp from '@/components/layout/FloatingWhatsApp';
import { getStoreSettings } from '@/server/actions/settings.action';

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getStoreSettings();

  if (settings?.maintenanceMode) {
    return (
      <MaintenanceMode
        storeName={settings.storeName}
        supportEmail={settings.supportEmail}
      />
    );
  }

  return (
    <div className='min-h-screen flex flex-col justify-between pb-24 md:pb-0'>
      <Navbar />
      <main className='flex-1'>{children}</main>
      <Footer />
      <CartToast />
      <FloatingWhatsApp />
      <MobileBottomNav />
    </div>
  );
}
