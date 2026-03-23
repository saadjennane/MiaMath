import { createServerSupabaseClient } from '@/lib/supabase/server';
import { PerformanceColor } from '@/lib/types';
import Header from '@/components/Header';
import PerformanceBadge from '@/components/PerformanceBadge';

export default async function HistoryPage() {
  const supabase = await createServerSupabaseClient();

  // Get default child
  const { data: children } = await supabase
    .from('children')
    .select('id, first_name')
    .limit(1);

  const child = children?.[0];

  if (!child) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center px-4">
          <p className="text-slate-500 text-center">Aucun profil trouvé. Commence par résoudre un problème !</p>
        </div>
      </div>
    );
  }

  // Fetch all completed attempts with problem info
  const { data: attempts } = await supabase
    .from('attempts')
    .select(`
      id,
      problem_id,
      started_at,
      completed_at,
      duration_seconds,
      reasoning_try_count,
      reasoning_validated,
      final_answer_correct,
      performance_color,
      problems (title, difficulty_color)
    `)
    .eq('child_id', child.id)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false });

  const completedAttempts = attempts || [];

  // Calculate stats
  const stats = {
    total: completedAttempts.length,
    dark_green: completedAttempts.filter(a => a.performance_color === 'dark_green').length,
    light_green: completedAttempts.filter(a => a.performance_color === 'light_green').length,
    yellow: completedAttempts.filter(a => a.performance_color === 'yellow').length,
    orange: completedAttempts.filter(a => a.performance_color === 'orange').length,
    red: completedAttempts.filter(a => a.performance_color === 'red').length,
    avg_time: completedAttempts.length > 0
      ? Math.round(completedAttempts.reduce((sum, a) => sum + (a.duration_seconds || 0), 0) / completedAttempts.length)
      : 0,
    to_review: completedAttempts.filter(a => a.performance_color === 'red' || a.performance_color === 'orange').length,
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <div className="px-4 py-6 space-y-6">
        {/* Welcome */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Mon historique</h2>
          <p className="text-sm text-slate-500 mt-1">{child.first_name} — {stats.total} problème{stats.total > 1 ? 's' : ''} résolu{stats.total > 1 ? 's' : ''}</p>
        </div>

        {/* Stats overview */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-600 mb-3">Mes résultats</h3>
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { color: 'dark_green' as PerformanceColor, count: stats.dark_green, emoji: '' },
              { color: 'light_green' as PerformanceColor, count: stats.light_green, emoji: '' },
              { color: 'yellow' as PerformanceColor, count: stats.yellow, emoji: '' },
              { color: 'orange' as PerformanceColor, count: stats.orange, emoji: '' },
              { color: 'red' as PerformanceColor, count: stats.red, emoji: '' },
            ].map(({ color, count }) => (
              <div key={color} className="flex flex-col items-center gap-1">
                <PerformanceBadge color={color} size="sm" />
                <span className="text-lg font-bold text-slate-700">{count}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
            <div className="text-center">
              <p className="text-xs text-slate-400">Temps moyen</p>
              <p className="text-sm font-bold text-slate-700">{formatDuration(stats.avg_time)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-400">À revoir</p>
              <p className="text-sm font-bold text-slate-700">{stats.to_review}</p>
            </div>
          </div>
        </div>

        {/* Attempt history */}
        <div>
          <h3 className="text-sm font-semibold text-slate-600 mb-3">Derniers problèmes</h3>
          <div className="space-y-2">
            {completedAttempts.map((attempt: any) => (
              <div key={attempt.id} className="bg-white rounded-xl p-3 border border-slate-100 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">
                    {attempt.problems?.title || 'Problème'}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-400">
                      {attempt.completed_at ? formatDate(attempt.completed_at) : '—'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {attempt.duration_seconds ? formatDuration(attempt.duration_seconds) : '—'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {attempt.reasoning_try_count} essai{attempt.reasoning_try_count > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="ml-2">
                  {attempt.performance_color && (
                    <PerformanceBadge color={attempt.performance_color as PerformanceColor} size="sm" />
                  )}
                </div>
              </div>
            ))}

            {completedAttempts.length === 0 && (
              <p className="text-center text-slate-400 py-8">
                Aucun problème résolu pour le moment. Commence maintenant !
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
