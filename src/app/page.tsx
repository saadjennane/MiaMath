import { createServerSupabaseClient } from '@/lib/supabase/server';
import { Problem, ProblemWithStatus, DifficultyColor } from '@/lib/types';
import ProblemList from './ProblemList';

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();

  // For MVP, use a default child or first child
  const { data: children } = await supabase
    .from('children')
    .select('id')
    .limit(1);

  const childId = children?.[0]?.id;

  // Fetch all active problems
  const { data: problems } = await supabase
    .from('problems')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  // Fetch attempts for this child
  let attempts: { problem_id: string; performance_color: string | null; completed_at: string | null }[] = [];
  if (childId) {
    const { data } = await supabase
      .from('attempts')
      .select('problem_id, performance_color, completed_at')
      .eq('child_id', childId)
      .order('created_at', { ascending: false });
    attempts = data || [];
  }

  // Build problem list with status
  const problemsWithStatus: ProblemWithStatus[] = (problems || []).map((p: Problem) => {
    const problemAttempts = attempts.filter(a => a.problem_id === p.id);
    const completedAttempts = problemAttempts.filter(a => a.completed_at);
    const lastCompleted = completedAttempts[0];

    let status: 'not_started' | 'in_progress' | 'completed' = 'not_started';
    if (completedAttempts.length > 0) status = 'completed';
    else if (problemAttempts.length > 0) status = 'in_progress';

    return {
      ...p,
      status,
      last_performance_color: lastCompleted?.performance_color as ProblemWithStatus['last_performance_color'],
      attempt_count: problemAttempts.length,
    };
  });

  return (
    <div className="pb-6">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-slate-800">Mes problèmes</h1>
        <p className="text-sm text-slate-500 mt-1">Choisis un problème et explique ton raisonnement</p>
      </div>
      <ProblemList problems={problemsWithStatus} />
    </div>
  );
}
