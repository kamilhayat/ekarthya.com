'use client';

import { UserRole } from '@/types/user';
import { hasRole } from '@/lib/rbac';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
}

export default function RoleGuard({
  children,
  allowedRoles,
  fallback = null,
}: RoleGuardProps) {
  const { user } = useCurrentUser();

  if (!hasRole(user?.role, allowedRoles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
