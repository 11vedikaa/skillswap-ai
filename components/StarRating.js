'use client';

import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 16, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(s)}
          className={readOnly ? 'cursor-default' : 'cursor-pointer'}
        >
          <Star
            size={size}
            fill={s <= value ? '#F2A93B' : 'none'}
            stroke={s <= value ? '#D6902A' : '#5C6570'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}
