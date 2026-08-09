'use client';

import { useSession } from 'next-auth/react';
import { UserRole } from '@/server/models/user.model';
import { hasRole } from '@/lib/rbac';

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
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role;

  if (!hasRole(userRole, allowedRoles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
