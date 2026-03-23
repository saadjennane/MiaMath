import { createServerSupabaseClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ProblemSolver from './ProblemSolver';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProblemPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: problem } = await supabase
    .from('problems')
    .select('*')
    .eq('id', id)
    .single();

  if (!problem) notFound();

  // Get default child
  const { data: children } = await supabase
    .from('children')
    .select('id')
    .limit(1);

  const childId = children?.[0]?.id || null;

  return <ProblemSolver problem={problem} childId={childId} />;
}
