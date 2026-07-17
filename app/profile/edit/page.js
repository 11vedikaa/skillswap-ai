'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { X, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';

const CATEGORIES = ['Tech', 'Design', 'Music', 'Languages', 'Academics', 'Lifestyle', 'General'];

export default function EditProfile() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [form, setForm] = useState(null);
  const [newOffered, setNewOffered] = useState({ name: '', category: 'General', level: 'Intermediate' });
  const [newWanted, setNewWanted] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/signin');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch(`/api/users/${session.user.id}`).then((r) => r.json()).then((d) => setForm(d.user));
  }, [status, session]);

  if (!form) return null;

  function addOffered() {
    if (!newOffered.name.trim()) return;
    setForm((f) => ({ ...f, skillsOffered: [...f.skillsOffered, { ...newOffered }] }));
    setNewOffered({ name: '', category: 'General', level: 'Intermediate' });
  }
  function removeOffered(i) {
    setForm((f) => ({ ...f, skillsOffered: f.skillsOffered.filter((_, idx) => idx !== i) }));
  }
  function addWanted() {
    if (!newWanted.trim()) return;
    setForm((f) => ({ ...f, skillsWanted: [...f.skillsWanted, { name: newWanted, category: 'General' }] }));
    setNewWanted('');
  }
  function removeWanted(i) {
    setForm((f) => ({ ...f, skillsWanted: f.skillsWanted.filter((_, idx) => idx !== i) }));
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${session.user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, bio: form.bio, college: form.college,
          skillsOffered: form.skillsOffered, skillsWanted: form.skillsWanted, availability: form.availability,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success('Profile updated');
      router.push(`/profile/${session.user.id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <h1 className="text-2xl mb-7">Edit your profile</h1>

      <div className="space-y-6">
        <div className="ledger-card !p-4">
          <p className="text-sm text-ink-dim">
            Add at least one skill you teach, then save. Other students can book you for that skill, and completing a
            teaching session earns credits.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">College</label>
            <input className="input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label">Bio</label>
          <textarea className="input" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>

        <div>
          <label className="label">Skills you teach</label>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {form.skillsOffered.map((s, i) => (
              <span key={i} className="text-xs bg-sage/10 text-sage-dark border border-sage/25 rounded-full pl-2.5 pr-1 py-1 flex items-center gap-1.5">
                {s.name}
                <button onClick={() => removeOffered(i)}><X size={12} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            <input className="input flex-1 min-w-[140px]" placeholder="e.g. Data Structures" value={newOffered.name} onChange={(e) => setNewOffered({ ...newOffered, name: e.target.value })} />
            <select className="input !w-auto" value={newOffered.category} onChange={(e) => setNewOffered({ ...newOffered, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input !w-auto" value={newOffered.level} onChange={(e) => setNewOffered({ ...newOffered, level: e.target.value })}>
              {['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <button type="button" onClick={addOffered} className="btn-secondary !px-3"><Plus size={14} /></button>
          </div>
        </div>

        <div>
          <label className="label">Skills you want to learn</label>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {form.skillsWanted.map((s, i) => (
              <span key={i} className="text-xs bg-clay/10 text-clay-dark border border-clay/25 rounded-full pl-2.5 pr-1 py-1 flex items-center gap-1.5">
                {s.name}
                <button onClick={() => removeWanted(i)}><X size={12} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="input flex-1" placeholder="e.g. UI/UX Design" value={newWanted} onChange={(e) => setNewWanted(e.target.value)} />
            <button type="button" onClick={addWanted} className="btn-secondary !px-3"><Plus size={14} /></button>
          </div>
        </div>

        <div>
          <label className="label">Weekly availability</label>
          <AvailabilityCalendar slots={form.availability} onChange={(slots) => setForm({ ...form, availability: slots })} />
        </div>

        <button onClick={save} disabled={saving} className="btn-primary w-full">{saving ? 'Saving…' : 'Save profile'}</button>
      </div>
    </div>
  );
}
