import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { createLocalUser } from '@/lib/local-users';
import User from '@/models/User';

export async function POST(req) {
  try {
    const { name, email, password, college } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    let useLocalStore = false;
    try {
      await connectDB();
    } catch (error) {
      console.warn('Registering local development user:', error.message);
      useLocalStore = true;
    }

    const hashed = await bcrypt.hash(password, 10);

    if (useLocalStore) {
      try {
        const user = await createLocalUser({ name, email, password: hashed, college });
        return NextResponse.json({ id: user._id, name: user.name, email: user.email, mode: 'local' }, { status: 201 });
      } catch (error) {
        if (error.code === 'DUPLICATE_EMAIL') {
          return NextResponse.json({ error: error.message }, { status: 409 });
        }
        throw error;
      }
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: 'An account with that email already exists' }, { status: 409 });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      college: college || '',
    });

    return NextResponse.json({ id: user._id, name: user.name, email: user.email }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
