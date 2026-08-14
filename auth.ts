import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import connectToDatabase from '@/server/mongoose';
import User from '@/server/models/user.model';
import { findOrCreateOAuthUser } from '@/lib/oauthUser';
import bcrypt from 'bcryptjs';

export const { handlers, signIn, signOut, auth } = NextAuth({
  basePath: '/api/v1/auth',
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid email or password');
        }

        await connectToDatabase();

        const user = await User.findOne({
          email: (credentials.email as string).toLowerCase(),
        }).select('+password');

        if (!user || !user.password) {
          throw new Error('Invalid email or password');
        }

        const isPasswordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password,
        );

        if (!isPasswordMatch) {
          throw new Error('Invalid email or password');
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        if (!user.email) return false;

        try {
          await findOrCreateOAuthUser({
            email: user.email,
            name: user.name,
            image: user.image,
          });
        } catch (error) {
          console.error('[Google OAuth] signIn callback failed:', error);
          return false;
        }
      }

      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      if (account?.provider === 'google' && user?.email) {
        try {
          const dbUser = await findOrCreateOAuthUser({
            email: user.email,
            name: user.name,
            image: user.image,
          });

          token.id = dbUser.id;
          token.role = dbUser.role;
          token.email = dbUser.email;
          token.name = dbUser.name;
          token.picture = dbUser.image;
        } catch (error) {
          console.error('[Google OAuth] jwt callback failed:', error);
          throw error;
        }

        return token;
      }

      if (trigger === 'update' && session?.image) {
        token.picture = session.image;
      }

      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || 'customer';
        if (user.image) token.picture = user.image;
      } else if (token.email) {
        // Always fetch fresh image from DB on token load/refresh
        try {
          await connectToDatabase();
          const dbUser = await User.findOne({ email: (token.email as string).toLowerCase() }).select('image');
          if (dbUser?.image) {
            token.picture = dbUser.image;
          }
        } catch (err) {
          console.error('[JWT] error fetching db user image:', err);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
        if (token.email) session.user.email = token.email as string;
        if (token.name) session.user.name = token.name as string;
        if (token.picture) session.user.image = token.picture as string;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          await findOrCreateOAuthUser({
            email: user.email,
            name: user.name,
            image: user.image,
          });
        } catch (error) {
          console.error('[Google OAuth] events.signIn sync failed:', error);
        }
      }
    },
  },
  pages: {
    signIn: '/sign-in',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.AUTH_SECRET,
});
