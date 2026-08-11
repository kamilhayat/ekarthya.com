import { Suspense } from 'react';
import AdminNewslettersClient from './_client';
import { Loader2 } from 'lucide-react';

export const metadata = {
  title: 'Newsletter Subscribers | Admin Dashboard',
  description: 'Manage storefront newsletter email subscribers',
};

export default function AdminNewslettersPage() {
  return (
    <Suspense
      fallback={
        <div className='flex items-center justify-center min-h-100'>
          <Loader2 className='w-8 h-8 animate-spin text-primary-700' />
        </div>
      }
    >
      <AdminNewslettersClient />
    </Suspense>
  );
}
