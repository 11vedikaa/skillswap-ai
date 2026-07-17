'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import StarRating from './StarRating';
import BookingModal from './BookingModal';

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function SkillCard({ teacher }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="ledger-card flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="grid w-11 h-11 place-items-center rounded-full bg-sage/15 text-sage-dark border border-ink/10 font-display text-sm">
              {initials(teacher.name)}
            </div>
            <div>
              <p className="font-display font-medium leading-tight">{teacher.name}</p>
              {teacher.college && <p className="text-xs text-ink-dim">{teacher.college}</p>}
            </div>
          </div>
          {teacher.ratingCount > 0 && (
            <div className="flex flex-col items-end">
              <StarRating value={Math.round(teacher.ratingAvg)} readOnly size={13} />
              <span className="text-[11px] text-ink-dim mt-0.5">{teacher.ratingCount} reviews</span>
            </div>
          )}
        </div>

        {teacher.bio && <p className="text-sm text-ink-dim line-clamp-2">{teacher.bio}</p>}

        <div className="flex flex-wrap gap-1.5">
          {teacher.skillsOffered?.slice(0, 4).map((s) => (
            <span key={s._id || s.name} className="text-xs bg-sage/10 text-sage-dark border border-sage/25 rounded-full px-2.5 py-0.5">
              {s.name}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-ink-dim flex items-center gap-1">
            <Calendar size={13} /> {teacher.availability?.length || 0} slots/week
          </span>
          <button onClick={() => setOpen(true)} className="btn-primary !px-4 !py-1.5 text-xs">
            Book a session
          </button>
        </div>
      </div>

      {open && <BookingModal teacher={teacher} onClose={() => setOpen(false)} />}
    </>
  );
}
