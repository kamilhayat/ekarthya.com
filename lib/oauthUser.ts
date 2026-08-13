import connectToDatabase from '@/server/mongoose';
import User from '@/server/models/user.model';
import { UserRole } from '@/types/user';

export interface OAuthUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

export async function findOrCreateOAuthUser(params: {
  email: string;
  name?: string | null;
  image?: string | null;
}): Promise<OAuthUserRecord> {
  const email = params.email.toLowerCase().trim();
  if (!email) {
    throw new Error('OAuth account is missing an email address');
  }

  const image = params.image?.trim() || undefined;

  await connectToDatabase();

  let dbUser = await User.findOne({ email });

  if (!dbUser) {
    dbUser = await User.create({
      name: params.name?.trim() || 'Customer',
      email,
      image,
      role: 'customer',
      addresses: [],
    });
  } else {
    const updates: Record<string, string> = {};

    if (image && dbUser.image !== image) {
      updates.image = image;
    }

    if (params.name?.trim() && dbUser.name !== params.name.trim()) {
      updates.name = params.name.trim();
    }

    if (Object.keys(updates).length > 0) {
      dbUser = await User.findByIdAndUpdate(dbUser._id, updates, {
        new: true,
      });
    }
  }

  if (!dbUser) {
    throw new Error('Failed to load OAuth user from database');
  }

  return {
    id: dbUser._id.toString(),
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    image: dbUser.image,
  };
}
