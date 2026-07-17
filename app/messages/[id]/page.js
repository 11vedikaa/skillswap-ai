'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import ChatWindow from '@/components/ChatWindow';

export default function ConversationPage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [otherUser, setOtherUser] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/conversations')
      .then((r) => r.json())
      .then((list) => {
        const convo = list.find((c) => c._id === id);
        if (convo) setOtherUser(convo.participants.find((p) => p._id !== session.user.id));
      });
  }, [status, id, session]);

  if (status !== 'authenticated') return null;

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <ChatWindow conversationId={id} otherUser={otherUser} />
    </div>
  );
}
