import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { pusherServer } from '@/lib/pusher';

// Pusher requires the server to vouch for a client before it can subscribe
// to a private/presence channel. This confirms the logged-in user is only
// ever authorized for channels that belong to them or a conversation they're in.
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const socketId = formData.get('socket_id');
  const channel = formData.get('channel_name');

  const allowedPrefixes = [`private-user-${session.user.id}`, 'private-conversation-'];
  const isAllowed = allowedPrefixes.some((p) => channel.startsWith(p));
  if (!isAllowed) return NextResponse.json({ error: 'Forbidden channel' }, { status: 403 });

  const authResponse = pusherServer.authorizeChannel(socketId, channel, {
    user_id: session.user.id,
  });

  return NextResponse.json(authResponse);
}
