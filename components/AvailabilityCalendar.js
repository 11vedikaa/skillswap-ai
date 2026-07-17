'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AvailabilityCalendar({ slots, onChange }) {
  const [day, setDay] = useState('Mon');
  const [start, setStart] = useState('18:00');
  const [end, setEnd] = useState('19:00');

  function addSlot() {
    if (start >= end) return;
    onChange([...slots, { day, start, end }]);
  }

  function removeSlot(idx) {
    onChange(slots.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 mb-4">
        {DAYS.map((d) => (
          <div key={d} className="text-center">
            <p className="text-xs font-display font-medium text-ink-dim mb-1.5">{d}</p>
            <div className="flex flex-col gap-1 min-h-[24px]">
              {slots.filter((s) => s.day === d).map((s, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => removeSlot(slots.indexOf(s))}
                  className="text-[10px] bg-sage/15 text-sage-dark border border-sage/25 rounded px-1 py-0.5 hover:bg-clay/15 hover:text-clay hover:border-clay/25 group"
                  title="Remove"
                >
                  {s.start}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <select className="input !w-auto text-xs" value={day} onChange={(e) => setDay(e.target.value)}>
          {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input type="time" className="input !w-auto text-xs" value={start} onChange={(e) => setStart(e.target.value)} />
        <span className="text-ink-dim text-xs">to</span>
        <input type="time" className="input !w-auto text-xs" value={end} onChange={(e) => setEnd(e.target.value)} />
        <button type="button" onClick={addSlot} className="btn-secondary !px-3 !py-1.5 text-xs">
          <Plus size={14} /> Add slot
        </button>
      </div>
    </div>
  );
}
