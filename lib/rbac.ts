import { UserRole } from '@/server/models/user.model';

export function isAdmin(role?: string | null): boolean {
  return role === 'admin';
}

export function isCustomer(role?: string | null): boolean {
  return role === 'customer';
}

export function hasRole(
  userRole?: string | null,
  allowedRoles: UserRole[] = [],
): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole as UserRole);
}
