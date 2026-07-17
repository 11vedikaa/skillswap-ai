import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { demoUsers } from '@/lib/demo-users';
import { findLocalUserById, updateLocalUser, withoutPassword } from '@/lib/local-users';
import { ensureLocalTeachingRequest } from '@/lib/local-interactions';
import User from '@/models/User';
import Review from '@/models/Review';

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using local profile data:', error.message);
    const user = withoutPassword(await findLocalUserById(params.id)) || demoUsers.find((item) => item._id === params.id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ user, reviews: [] });
  }

  const user = await User.findById(params.id).select('-password').lean();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const reviews = await Review.find({ to: params.id })
    .populate('from', 'name avatarSeed')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return NextResponse.json({ user, reviews });
}

// PATCH — only the logged-in user can edit their own profile.
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.id !== params.id) {
    return NextResponse.json({ error: 'You can only edit your own profile' }, { status: 403 });
  }

  const body = await req.json();
  const allowed = ['name', 'bio', 'college', 'skillsOffered', 'skillsWanted', 'availability'];
  const update = {};
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  try {
    await connectDB();
  } catch (error) {
    console.warn('Updating local profile data:', error.message);
    const user = withoutPassword(await updateLocalUser(params.id, update));
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    await ensureLocalTeachingRequest(user);
    return NextResponse.json(user);
  }

  const user = await User.findByIdAndUpdate(params.id, update, { new: true }).select('-password');
  return NextResponse.json(user);
}
