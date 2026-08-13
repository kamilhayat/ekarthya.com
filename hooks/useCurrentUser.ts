'use client';

import { useSession } from 'next-auth/react';
import type { Session } from 'next-auth';
import { UserRole } from '@/types/user';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
}

export function parseSessionUser(
  session: Session | null | undefined,
): CurrentUser | null {
  if (!session?.user) return null;

  const raw = session.user as CurrentUser;

  return {
    id: raw.id ?? '',
    name: session.user.name ?? '',
    email: session.user.email ?? '',
    role: raw.role ?? 'customer',
    image: session.user.image,
  };
}

export function getUserInitial(name?: string | null): string {
  if (!name?.trim()) return 'U';
  return name.trim().charAt(0).toUpperCase();
}

export function useCurrentUser() {
  const { data: session, status, update } = useSession();
  const user = parseSessionUser(session);

  return {
    user,
    session,
    status,
    update,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    isAdmin: user?.role === 'admin',
    isCustomer: user?.role === 'customer',
    initial: getUserInitial(user?.name),
  };
}
