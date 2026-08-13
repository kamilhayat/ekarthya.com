import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { isAdmin } from '@/lib/rbac';
import UnauthorizedContent from '@/components/auth/UnauthorizedContent';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/sign-in?callbackUrl=/admin');
  }

  const role = (session.user as { role?: string }).role;

  if (!isAdmin(role)) {
    return (
      <UnauthorizedContent
        description="You don't have permission to access the admin area. This section is restricted to administrators only."
        primaryHref='/'
        primaryLabel='Back to Store'
        secondaryHref='/account/profile'
        secondaryLabel='My Account'
      />
    );
  }

  return <>{children}</>;
}
