import { redirect } from 'next/navigation';
import { auth } from '@/auth';

export default async function AccountPage() {
  const session = await auth();

  if (!session) {
    redirect('/sign-in');
  }

  const role = (session.user as any)?.role;

  if (role === 'admin') {
    redirect('/admin');
  }

  redirect('/account/profile');
}