'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { MessageCircle, Pencil } from 'lucide-react';
import StarRating from '@/components/StarRating';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function Profile() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch(`/api/users/${id}`).then((r) => r.json()).then(setData);
  }, [status, id]);

  async function messageUser() {
    setStarting(true);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: id }),
      });
      const convo = await res.json().catch(() => ({}));
      if (!res.ok || !convo._id) throw new Error(convo.error || 'Could not start conversation');
      router.push(`/messages/${convo._id}`);
    } finally {
      setStarting(false);
    }
  }

  if (!data) return null;
  const { user, reviews } = data;
  const isMe = session?.user?.id === id;

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <div className="ledger-card flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
        <div className="flex items-center gap-4">
          <span className="grid w-16 h-16 place-items-center rounded-full bg-sage/15 text-sage-dark border border-ink/10 font-display">
            {initials(user.name)}
          </span>
          <div>
            <h1 className="text-xl">{user.name}</h1>
            {user.college && <p className="text-sm text-ink-dim">{user.college}</p>}
            {user.ratingCount > 0 && (
              <div className="flex items-center gap-1.5 mt-1">
                <StarRating value={Math.round(user.ratingAvg)} readOnly size={13} />
                <span className="text-xs text-ink-dim">({user.ratingCount})</span>
              </div>
            )}
          </div>
        </div>
        {isMe ? (
          <Link href="/profile/edit" className="btn-secondary"><Pencil size={14} /> Edit profile</Link>
        ) : (
          <button onClick={messageUser} disabled={starting} className="btn-primary">
            <MessageCircle size={14} /> Message
          </button>
        )}
      </div>

      {user.bio && <p className="text-ink-dim mb-8">{user.bio}</p>}

      <div className="grid sm:grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="text-sm font-display font-medium uppercase tracking-wide text-ink-dim mb-3">Teaches</h2>
          <div className="flex flex-wrap gap-1.5">
            {user.skillsOffered.length === 0 && <p className="text-sm text-ink-dim">Nothing listed yet.</p>}
            {user.skillsOffered.map((s) => (
              <span key={s._id} className="text-xs bg-sage/10 text-sage-dark border border-sage/25 rounded-full px-2.5 py-1">{s.name} · {s.level}</span>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-sm font-display font-medium uppercase tracking-wide text-ink-dim mb-3">Wants to learn</h2>
          <div className="flex flex-wrap gap-1.5">
            {user.skillsWanted.length === 0 && <p className="text-sm text-ink-dim">Nothing listed yet.</p>}
            {user.skillsWanted.map((s, i) => (
              <span key={i} className="text-xs bg-clay/10 text-clay-dark border border-clay/25 rounded-full px-2.5 py-1">{s.name}</span>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-display font-medium uppercase tracking-wide text-ink-dim mb-3">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-ink-dim">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="ledger-card !p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{r.from.name}</p>
                  <StarRating value={r.rating} readOnly size={13} />
                </div>
                <p className="text-xs text-ink-dim mb-1">on {r.skillName}</p>
                {r.comment && <p className="text-sm">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
