import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { findOrCreateLocalConversation, listLocalConversations } from '@/lib/local-interactions';
import Conversation from '@/models/Conversation';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using local conversations:', error.message);
    return NextResponse.json(await listLocalConversations(session.user.id));
  }

  const conversations = await Conversation.find({ participants: session.user.id })
    .populate('participants', 'name avatarSeed')
    .sort({ lastMessageAt: -1 })
    .lean();

  return NextResponse.json(conversations);
}

// POST { otherUserId } — finds an existing 1:1 conversation or creates one.
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { otherUserId } = body;
  if (!otherUserId) return NextResponse.json({ error: 'otherUserId required' }, { status: 400 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Creating local conversation:', error.message);
    try {
      const convo = await findOrCreateLocalConversation(session.user.id, otherUserId);
      return NextResponse.json(convo);
    } catch (localError) {
      return NextResponse.json({ error: localError.message }, { status: localError.status || 500 });
    }
  }

  let convo = await Conversation.findOne({
    participants: { $all: [session.user.id, otherUserId], $size: 2 },
  });

  if (!convo) {
    convo = await Conversation.create({ participants: [session.user.id, otherUserId] });
  }

  return NextResponse.json(convo);
}
