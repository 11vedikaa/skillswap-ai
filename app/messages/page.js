'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function MessagesInbox() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [conversations, setConversations] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/conversations').then((r) => r.json()).then(setConversations);
    }
  }, [status]);

  if (!conversations) return null;

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <h1 className="text-2xl mb-7">Messages</h1>

      {conversations.length === 0 ? (
        <p className="text-sm text-ink-dim">No conversations yet — message a teacher from their profile to get started.</p>
      ) : (
        <div className="space-y-2">
          {conversations.map((c) => {
            const other = c.participants.find((p) => p._id !== session.user.id);
            return (
              <Link
                key={c._id}
                href={`/messages/${c._id}`}
                className="ledger-card !p-4 flex items-center gap-3 hover:shadow-lift transition-shadow"
              >
                <span className="grid w-10 h-10 place-items-center rounded-full bg-sage/15 text-sage-dark text-xs font-display">
                  {initials(other?.name)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-medium text-sm">{other?.name}</p>
                  <p className="text-xs text-ink-dim truncate">{c.lastMessage || 'Say hello'}</p>
                </div>
                <span className="text-[11px] text-ink-dim shrink-0">
                  {c.lastMessageAt ? formatDistanceToNow(new Date(c.lastMessageAt), { addSuffix: true }) : ''}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
