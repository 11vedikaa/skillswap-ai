'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import StarRating from '@/components/StarRating';

const STATUS_STYLE = {
  pending: 'bg-marigold/15 text-marigold-dark border-marigold/30',
  confirmed: 'bg-sage/15 text-sage-dark border-sage/30',
  completed: 'bg-ink/10 text-ink border-ink/20',
  declined: 'bg-clay/10 text-clay border-clay/25',
  cancelled: 'bg-clay/10 text-clay border-clay/25',
};

function ReviewForm({ booking, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking._id, rating, comment }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not submit review');
      toast.success('Review submitted');
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3 pt-3 border-t border-ink/10 space-y-2">
      <StarRating value={rating} onChange={setRating} />
      <input className="input" placeholder="Say something about the session (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button onClick={submit} disabled={loading} className="btn-secondary !py-1.5 !px-4 text-xs">Submit review</button>
    </div>
  );
}

export default function Bookings() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState(null);
  const [reviewing, setReviewing] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  function load() {
    fetch('/api/bookings')
      .then((r) => r.json())
      .then(setBookings)
      .catch(() => setBookings([]));
  }

  useEffect(() => {
    if (status === 'authenticated') load();
  }, [status]);

  async function act(id, action) {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update this session');
      toast.success(`Session ${action}${action.endsWith('e') ? 'd' : 'ed'}`);
      await update();
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (!bookings) return null;

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="text-2xl mb-7">Your sessions</h1>

      {bookings.length === 0 ? (
        <p className="text-sm text-ink-dim">No sessions yet — book one from the marketplace.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isTeacher = b.teacher._id === session.user.id;
            const other = isTeacher ? b.student : b.teacher;
            const myConfirm = isTeacher ? b.teacherConfirmedComplete : b.studentConfirmedComplete;

            return (
              <div key={b._id} className="ledger-card">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <span className={`text-[10px] uppercase tracking-wide font-mono border rounded-full px-2 py-0.5 ${STATUS_STYLE[b.status]}`}>{b.status}</span>
                    <p className="font-display font-medium mt-1.5">{b.skillName}</p>
                    <p className="text-sm text-ink-dim">{isTeacher ? 'Teaching' : 'Learning from'} {other.name} · {new Date(b.date).toLocaleString()}</p>
                    <p className="text-xs text-ink-dim mt-0.5">{b.durationHours}h · {b.creditsCost} credits {isTeacher ? 'to be earned' : 'held in escrow'}</p>
                    {b.message && <p className="text-sm mt-2 italic text-ink-dim">"{b.message}"</p>}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    {b.status === 'pending' && isTeacher && (
                      <>
                        <button onClick={() => act(b._id, 'confirm')} className="btn-primary !py-1.5 !px-3 text-xs">Accept</button>
                        <button onClick={() => act(b._id, 'decline')} className="btn-secondary !py-1.5 !px-3 text-xs">Decline</button>
                      </>
                    )}
                    {b.status === 'pending' && !isTeacher && (
                      <button onClick={() => act(b._id, 'cancel')} className="btn-secondary !py-1.5 !px-3 text-xs">Cancel</button>
                    )}
                    {b.status === 'confirmed' && !myConfirm && (
                      <button onClick={() => act(b._id, 'complete')} className="btn-primary !py-1.5 !px-3 text-xs">Mark complete</button>
                    )}
                    {b.status === 'confirmed' && myConfirm && (
                      <span className="text-xs text-ink-dim self-center">Waiting on {other.name}…</span>
                    )}
                    {b.status === 'confirmed' && (
                      <button onClick={() => act(b._id, 'cancel')} className="btn-secondary !py-1.5 !px-3 text-xs">Cancel</button>
                    )}
                  </div>
                </div>

                {b.status === 'completed' && !b.reviewed && (
                  reviewing === b._id ? (
                    <ReviewForm booking={b} onDone={() => { setReviewing(null); load(); }} />
                  ) : (
                    <button onClick={() => setReviewing(b._id)} className="text-xs text-clay underline mt-2">Leave a review</button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
