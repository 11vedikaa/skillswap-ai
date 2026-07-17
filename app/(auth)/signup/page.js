'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function SignUp() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '' });
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const signInRes = await signIn('credentials', { email: form.email, password: form.password, redirect: false });
      if (signInRes.error) throw new Error(signInRes.error);

      toast.success('Welcome to SkillSwap! You start with 4 credits.');
      router.push('/profile/edit');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-16">
      <h1 className="text-2xl mb-1">Create your account</h1>
      <p className="text-sm text-ink-dim mb-7">Already have one? <Link href="/signin" className="text-clay underline">Sign in</Link></p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input required className="input" value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" required className="input" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className="label">College (optional)</label>
          <input className="input" value={form.college} onChange={(e) => set('college', e.target.value)} />
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" required minLength={6} className="input" value={form.password} onChange={(e) => set('password', e.target.value)} />
        </div>
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account…' : 'Join SkillSwap'}</button>
      </form>
    </div>
  );
}
