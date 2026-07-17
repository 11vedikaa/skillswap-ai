'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Coins, ArrowRight } from 'lucide-react';
import SkillCard from '@/components/SkillCard';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [matches, setMatches] = useState(null);
  const [matchMode, setMatchMode] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/match').then((r) => r.json()).then((d) => { setMatches(d.matches); setMatchMode(d.mode); });
    fetch('/api/bookings').then((r) => r.json()).then(setBookings);
  }, [status]);

  if (status !== 'authenticated') return null;

  const upcoming = bookings.filter((b) => ['pending', 'confirmed'].includes(b.status)).slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-clay mb-1">Dashboard</p>
          <h1 className="text-2xl">Welcome back, {session.user.name?.split(' ')[0]}</h1>
        </div>
        <div className="ledger-card !p-4 flex items-center gap-3">
          <Coins className="text-marigold-dark" size={22} />
          <div>
            <p className="text-xl font-display font-medium leading-none">{session.user.credits}</p>
            <p className="text-xs text-ink-dim">credits available</p>
          </div>
        </div>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg flex items-center gap-2"><Sparkles size={18} className="text-clay" /> Recommended for you</h2>
          <Link href="/profile/edit" className="text-xs text-clay underline">Update what you want to learn</Link>
        </div>

        {matches === null ? (
          <p className="text-sm text-ink-dim">Finding your best matches…</p>
        ) : matches.length === 0 ? (
          <div className="ledger-card">
            <p className="text-sm text-ink-dim">
              Add skills you want to learn to your profile and we'll match you with the best teachers on campus.
            </p>
            <Link href="/profile/edit" className="btn-secondary mt-3 inline-flex !py-1.5 !px-4 text-xs">Edit profile</Link>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {matches.slice(0, 3).map((m) => (
                <div key={m.user._id}>
                  <SkillCard teacher={m.user} />
                  <p className="text-xs text-clay mt-2 flex items-start gap-1"><Sparkles size={12} className="mt-0.5 shrink-0" /> {m.reason}</p>
                </div>
              ))}
            </div>
            {matchMode && matchMode !== 'ai' && (
              <p className="text-[11px] text-ink-dim mt-3">
                {matchMode === 'rule-based' ? 'Add an OpenAI API key for smarter AI-powered matching.' : ''}
              </p>
            )}
          </>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg">Upcoming sessions</h2>
          <Link href="/bookings" className="text-xs text-clay underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-ink-dim">Nothing booked yet — head to the marketplace to find a teacher.</p>
        ) : (
          <div className="grid sm:grid-cols-3 gap-4">
            {upcoming.map((b) => {
              const isTeacher = b.teacher._id === session.user.id;
              const other = isTeacher ? b.student : b.teacher;
              return (
                <div key={b._id} className="ledger-card">
                  <p className="text-xs font-mono uppercase tracking-wide text-ink-dim mb-1">{b.status}</p>
                  <p className="font-display font-medium">{b.skillName}</p>
                  <p className="text-sm text-ink-dim">{isTeacher ? 'Teaching' : 'Learning from'} {other.name}</p>
                  <p className="text-xs text-ink-dim mt-1">{new Date(b.date).toLocaleString()}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
