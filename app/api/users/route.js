import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { demoUsers, filterUsers } from '@/lib/demo-users';
import { readLocalUsers, withoutPassword } from '@/lib/local-users';
import User from '@/models/User';

// GET /api/users?skill=guitar&category=Music
// Powers the marketplace: search/browse who's teaching what.
export async function GET(req) {
  const session = await getServerSession(authOptions);

  const { searchParams } = new URL(req.url);
  const skill = searchParams.get('skill');
  const category = searchParams.get('category');

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using demo marketplace data:', error.message);
    const localUsers = (await readLocalUsers()).map(withoutPassword);
    return NextResponse.json(
      filterUsers([...demoUsers, ...localUsers], { currentUserId: session?.user?.id, skill, category }),
      { headers: { 'x-skillswap-data-source': 'demo' } }
    );
  }

  const query = session?.user?.id ? { _id: { $ne: session.user.id } } : {};

  if (skill) {
    query['skillsOffered.name'] = { $regex: skill, $options: 'i' };
  }
  if (category && category !== 'All') {
    query['skillsOffered.category'] = category;
  }

  const users = await User.find(query)
    .select('name bio avatarSeed college skillsOffered ratingAvg ratingCount availability')
    .sort({ ratingAvg: -1, createdAt: -1 })
    .limit(60)
    .lean();

  return NextResponse.json(users);
}
