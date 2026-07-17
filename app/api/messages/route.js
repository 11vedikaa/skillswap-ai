import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import { pusherServer } from '@/lib/pusher';
import { createLocalMessage, listLocalMessages } from '@/lib/local-interactions';

// GET /api/messages?conversationId=...
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get('conversationId');
  if (!conversationId) return NextResponse.json({ error: 'conversationId required' }, { status: 400 });

  try {
    await connectDB();
  } catch (error) {
    console.warn('Using local messages:', error.message);
    try {
      return NextResponse.json(await listLocalMessages(session.user.id, conversationId));
    } catch (localError) {
      return NextResponse.json({ error: localError.message }, { status: localError.status || 500 });
    }
  }

  const convo = await Conversation.findById(conversationId);
  if (!convo || !convo.participants.map(String).includes(session.user.id)) {
    return NextResponse.json({ error: 'Not your conversation' }, { status: 403 });
  }

  const messages = await Message.find({ conversation: conversationId })
    .sort({ createdAt: 1 })
    .limit(200)
    .lean();

  return NextResponse.json(messages);
}

// POST — send a message. Persists to Mongo AND pushes it live over Pusher
// so the other participant sees it instantly without polling.
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { conversationId, text } = body;
  if (!conversationId || !text?.trim()) {
    return NextResponse.json({ error: 'conversationId and text required' }, { status: 400 });
  }

  try {
    await connectDB();
  } catch (error) {
    console.warn('Creating local message:', error.message);
    try {
      const message = await createLocalMessage(session.user.id, conversationId, text);
      return NextResponse.json(message, { status: 201 });
    } catch (localError) {
      return NextResponse.json({ error: localError.message }, { status: localError.status || 500 });
    }
  }

  const convo = await Conversation.findById(conversationId);
  if (!convo || !convo.participants.map(String).includes(session.user.id)) {
    return NextResponse.json({ error: 'Not your conversation' }, { status: 403 });
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: session.user.id,
    text: text.trim(),
  });

  convo.lastMessage = text.trim().slice(0, 100);
  convo.lastMessageAt = new Date();
  await convo.save();

  try {
    await pusherServer.trigger(`private-conversation-${conversationId}`, 'message:new', {
      _id: message._id,
      conversation: conversationId,
      sender: session.user.id,
      text: message.text,
      createdAt: message.createdAt,
    });
  } catch (e) {
    console.error('Pusher notify failed (non-fatal):', e.message);
  }

  return NextResponse.json(message, { status: 201 });
}
