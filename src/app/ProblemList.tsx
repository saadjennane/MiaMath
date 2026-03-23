'use client';

import { useState } from 'react';
import ProblemCard from '@/components/ProblemCard';
import { ProblemWithStatus, DifficultyColor } from '@/lib/types';

const filters: { label: string; value: DifficultyColor | 'all' }[] = [
  { label: 'Tous', value: 'all' },
  { label: 'Facile', value: 'green' },
  { label: 'Moyen', value: 'orange' },
  { label: 'Difficile', value: 'red' },
];

export default function ProblemList({ problems }: { problems: ProblemWithStatus[] }) {
  const [filter, setFilter] = useState<DifficultyColor | 'all'>('all');

  const filtered = filter === 'all'
    ? problems
    : problems.filter(p => p.difficulty_color === filter);

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-2 px-4 mb-4 overflow-x-auto">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target
              ${filter === f.value
                ? 'bg-indigo-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
              }`}
          >
            {f.label}
            <span className="ml-1.5 text-xs opacity-70">
              {f.value === 'all' ? problems.length : problems.filter(p => p.difficulty_color === f.value).length}
            </span>
          </button>
        ))}
      </div>

      {/* Problem cards */}
      <div className="px-4 space-y-3">
        {filtered.map(problem => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-slate-400 py-8">Aucun problème trouvé</p>
        )}
      </div>
    </div>
  );
}
