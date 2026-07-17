import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { findLocalUserByEmail, findLocalUserById } from '@/lib/local-users';
import User from '@/models/User';

export const authOptions = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/signin',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        const email = credentials.email.toLowerCase();
        let user;

        try {
          await connectDB();
          user = await User.findOne({ email }).select('+password');
        } catch (error) {
          console.warn('Using local development auth:', error.message);
          user = await findLocalUserByEmail(email);
        }

        if (!user) throw new Error('No account found with that email');

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) throw new Error('Incorrect password');

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          credits: user.credits,
          avatarSeed: user.avatarSeed,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.credits = user.credits;
        token.avatarSeed = user.avatarSeed;
      }
      // Credits change server-side on every booking action. The client calls
      // useSession().update() after those actions, which sets trigger==='update'
      // here — re-read the balance from the DB so the navbar never shows a stale number.
      if (trigger === 'update') {
        try {
          await connectDB();
        } catch {
          const fresh = await findLocalUserById(token.id);
          if (fresh) token.credits = fresh.credits;
          return token;
        }
        const fresh = await User.findById(token.id).select('credits');
        if (fresh) token.credits = fresh.credits;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.credits = token.credits;
        session.user.avatarSeed = token.avatarSeed;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
