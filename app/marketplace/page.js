'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import SkillCard from '@/components/SkillCard';

const CATEGORIES = ['All', 'Tech', 'Design', 'Music', 'Languages', 'Academics', 'Lifestyle', 'General'];

export default function Marketplace() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('skill', query);
    if (category !== 'All') params.set('category', category);

    setError('');
    fetch(`/api/users?${params}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load marketplace');
        return data;
      })
      .then(setUsers)
      .catch((err) => {
        setError(err.message || 'Could not load marketplace');
        setUsers([]);
      });
  }, [query, category]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-clay mb-1">Marketplace</p>
      <h1 className="text-2xl mb-6">Who's teaching what</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-dim" />
          <input
            className="input !pl-10"
            placeholder="Search a skill - Guitar, DSA, Figma..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select className="input !w-auto" value={category} onChange={(event) => setCategory(event.target.value)}>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-clay">{error}</p>}

      {users === null ? (
        <p className="text-sm text-ink-dim">Loading...</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-ink-dim">No one's teaching that yet - be the first to add it to your profile.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((user) => (
            <SkillCard key={user._id} teacher={user} />
          ))}
        </div>
      )}
    </div>
  );
}
