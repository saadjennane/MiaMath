'use client';

import Link from 'next/link';
import { ProblemWithStatus, PerformanceColor } from '@/lib/types';

const difficultyLabel: Record<string, string> = {
  green: 'Facile',
  orange: 'Moyen',
  red: 'Difficile',
};

const statusLabel: Record<string, string> = {
  not_started: 'Nouveau',
  in_progress: 'En cours',
  completed: 'Terminé',
};

const statusIcon: Record<string, string> = {
  not_started: '○',
  in_progress: '◐',
  completed: '●',
};

function PerfDot({ color }: { color?: PerformanceColor }) {
  if (!color) return null;
  const cls: Record<PerformanceColor, string> = {
    dark_green: 'bg-green-800',
    light_green: 'bg-green-500',
    yellow: 'bg-yellow-400',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
  };
  return <span className={`inline-block w-3 h-3 rounded-full ${cls[color]}`} />;
}

export default function ProblemCard({ problem }: { problem: ProblemWithStatus }) {
  return (
    <Link href={`/problem/${problem.id}`} className="block">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 active:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-slate-800 truncate flex-1 mr-2">
            {problem.title}
          </h3>
          <span className={`diff-${problem.difficulty_color} text-xs font-medium px-2.5 py-1 rounded-full`}>
            {difficultyLabel[problem.difficulty_color]}
          </span>
        </div>
        <p className="text-sm text-slate-500 line-clamp-2 mb-3">
          {problem.statement}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <span>{statusIcon[problem.status]}</span>
            {statusLabel[problem.status]}
          </span>
          <PerfDot color={problem.last_performance_color} />
        </div>
      </div>
    </Link>
  );
}
