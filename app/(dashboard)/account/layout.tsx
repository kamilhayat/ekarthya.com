import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { isAdmin } from '@/lib/rbac';
import UnauthorizedContent from '@/components/auth/UnauthorizedContent';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/sign-in?callbackUrl=/account/profile');
  }

  const role = (session.user as { role?: string }).role;

  if (isAdmin(role)) {
    return (
      <UnauthorizedContent
        description='Admin accounts use the admin dashboard. Customer account pages are not available for your role.'
        primaryHref='/admin'
        primaryLabel='Go to Admin'
        secondaryHref='/'
        secondaryLabel='Back to Store'
      />
    );
  }

  return <>{children}</>;
}
