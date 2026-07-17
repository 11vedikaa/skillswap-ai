import Link from 'next/link';
import Ticker from '@/components/Ticker';
import { Sparkles, Coins, Calendar, Star, MessageCircle, Users } from 'lucide-react';

const FEATURES = [
  { icon: Coins, title: 'Credits, not cash', text: 'Teach one hour, earn one credit. Spend it learning anything else on the platform.' },
  { icon: Sparkles, title: 'AI matching', text: 'Tell SkillSwap what you want to learn — it finds the best-fit teachers on campus.' },
  { icon: Calendar, title: 'Real availability', text: 'Set your weekly slots once. Others book straight into the gaps that work for you.' },
  { icon: Star, title: 'Ratings that mean something', text: 'Every session ends in a review, so reputation is earned, not claimed.' },
  { icon: MessageCircle, title: 'Built-in chat', text: 'Sort out the details in real time before your session starts.' },
  { icon: Users, title: 'Escrowed credits', text: 'Credits are held until both sides confirm — no one gets stiffed.' },
];

export default function Home() {
  return (
    <div>
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-10 grid md:grid-cols-[1.2fr_1fr] gap-10 items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-clay mb-4">The campus skill economy</p>
          <h1 className="text-4xl sm:text-5xl leading-[1.05] mb-5">
            Teach two hours of DSA.<br />Learn guitar with the credits.
          </h1>
          <p className="text-ink-dim text-lg max-w-md mb-8">
            SkillSwap is where students trade what they know for what they want to learn —
            no money, no gatekeeping, just a fair exchange.
          </p>
          <div className="flex items-center gap-3">
            <Link href="/signup" className="btn-primary">Start swapping</Link>
            <Link href="/marketplace" className="btn-secondary">Browse skills</Link>
          </div>
        </div>

        <div className="ledger-card">
          <p className="font-mono text-xs text-ink-dim mb-3">YOUR LEDGER (EXAMPLE)</p>
          <div className="space-y-2.5 font-mono text-sm">
            <div className="flex justify-between"><span>Taught DSA · 2h</span><span className="text-sage-dark">+2.0</span></div>
            <div className="flex justify-between"><span>Learned UI/UX · 1h</span><span className="text-clay">-1.0</span></div>
            <div className="flex justify-between"><span>Taught Guitar · 1h</span><span className="text-sage-dark">+1.0</span></div>
            <div className="flex justify-between"><span>Learned Photoshop · 1.5h</span><span className="text-clay">-1.5</span></div>
            <div className="border-t border-ink/10 pt-2.5 flex justify-between font-medium">
              <span>Balance</span><span>4.5 credits</span>
            </div>
          </div>
        </div>
      </section>

      <Ticker />

      <section className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-2xl mb-8">Everything a fair trade needs</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ledger-card">
              <Icon size={20} className="text-clay mb-3" />
              <h3 className="text-base mb-1.5">{title}</h3>
              <p className="text-sm text-ink-dim">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink text-paper py-16">
        <div className="max-w-6xl mx-auto px-5 text-center">
          <h2 className="text-2xl mb-3">Your skills are worth something. Start trading them.</h2>
          <p className="text-paper/60 mb-7 max-w-lg mx-auto">Join with your college email — everyone starts with 4 free credits.</p>
          <Link href="/signup" className="inline-flex items-center justify-center gap-2 bg-marigold text-ink font-display text-sm font-medium px-6 py-3 rounded-full hover:bg-marigold-dark transition-colors">
            Create your account
          </Link>
        </div>
      </section>
    </div>
  );
}
