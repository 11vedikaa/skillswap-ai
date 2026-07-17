'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function BookingModal({ teacher, onClose }) {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [skillName, setSkillName] = useState(teacher.skillsOffered?.[0]?.name || '');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const cost = Math.ceil(Number(duration) || 1);
  const insufficientCredits = (session?.user?.credits ?? 0) < cost;

  async function submit(e) {
    e.preventDefault();
    if (!date) return toast.error('Pick a date and time');
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId: teacher._id, skillName, date, durationHours: duration, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not book this session');
      toast.success(`Session requested — ${cost} credits held in escrow`);
      await update();
      onClose();
      router.push('/bookings');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-card border border-ink/10 shadow-lift w-full max-w-md p-6 relative"
      >
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-ink-dim hover:text-ink">
          <X size={18} />
        </button>

        <h3 className="text-lg mb-1">Book a session with {teacher.name}</h3>
        <p className="text-sm text-ink-dim mb-5">Credits are held until you both confirm the session happened.</p>

        <div className="space-y-4">
          <div>
            <label className="label">Skill</label>
            <select className="input" value={skillName} onChange={(e) => setSkillName(e.target.value)}>
              {teacher.skillsOffered?.map((s) => (
                <option key={s._id || s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Date & time</label>
            <input type="datetime-local" className="input" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>

          <div>
            <label className="label">Duration (hours)</label>
            <input
              type="number" min="0.5" max="8" step="0.5"
              className="input" value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Message (optional)</label>
            <textarea className="input" rows={2} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What would you like to focus on?" />
          </div>

          <div className="flex items-center justify-between bg-paper rounded-lg px-3.5 py-2.5">
            <span className="text-sm text-ink-dim">Cost</span>
            <span className="credit-pill">{cost} credits</span>
          </div>

          {insufficientCredits && (
            <p className="text-xs text-clay">You don't have enough credits — teach a session to earn more first.</p>
          )}

          <button type="submit" disabled={loading || insufficientCredits} className="btn-primary w-full">
            {loading ? 'Requesting…' : 'Request session'}
          </button>
        </div>
      </form>
    </div>
  );
}
