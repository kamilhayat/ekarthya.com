import { Suspense } from 'react';
import AdminContactMessagesClient from './_client';
import { Loader2 } from 'lucide-react';

export const metadata = {
  title: 'Contact Messages | Admin Dashboard',
  description: 'View and manage customer contact form submissions',
};

export default function AdminContactMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className='flex items-center justify-center min-h-100'>
          <Loader2 className='w-8 h-8 animate-spin text-primary-700' />
        </div>
      }
    >
      <AdminContactMessagesClient />
    </Suspense>
  );
}
