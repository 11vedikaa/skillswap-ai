'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Coins, MessageCircle, LayoutDashboard, Store } from 'lucide-react';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-ink/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/" className="font-display font-bold text-lg tracking-tight">
          Skill<span className="text-clay">Swap</span>
        </Link>

        {status === 'authenticated' ? (
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/marketplace" className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm hover:text-clay transition-colors">
              <Store size={16} /> Marketplace
            </Link>
            <Link href="/dashboard" className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm hover:text-clay transition-colors">
              <LayoutDashboard size={16} /> Dashboard
            </Link>
            <Link href="/messages" className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm hover:text-clay transition-colors">
              <MessageCircle size={16} /> Messages
            </Link>

            <Link href="/dashboard" className="credit-pill ml-1">
              <Coins size={13} /> {session.user.credits ?? 0}
            </Link>

            <Link href={`/profile/${session.user.id}`} className="ml-1">
              <span className="grid w-9 h-9 place-items-center rounded-full border border-ink/15 bg-white text-[11px] font-display text-clay">
                {initials(session.user.name)}
              </span>
            </Link>
            <button onClick={() => signOut({ callbackUrl: '/' })} className="text-xs text-ink-dim hover:text-clay ml-1 px-2">
              Sign out
            </button>
          </nav>
        ) : status === 'loading' ? null : (
          <nav className="flex items-center gap-2">
            <Link href="/signin" className="btn-secondary !px-4 !py-2 text-xs">Sign in</Link>
            <Link href="/signup" className="btn-primary !px-4 !py-2 text-xs">Join free</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
