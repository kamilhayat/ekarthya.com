import { auth } from '@/auth';
import { AppError, StatusCodes } from '@/lib/actionHelpers';

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new AppError('Please sign in to continue', StatusCodes.UNAUTHORIZED);
  }
  if ((session.user as { role?: string }).role !== 'admin') {
    throw new AppError('Admin access required', StatusCodes.FORBIDDEN);
  }
  return session;
}
