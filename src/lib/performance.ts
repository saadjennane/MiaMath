import { PerformanceColor } from './types';

interface PerformanceInput {
  reasoning_validated: boolean;
  reasoning_try_count: number;
  final_answer_correct: boolean;
  duration_seconds: number;
  difficulty_color: string;
}

export function calculatePerformanceColor(input: PerformanceInput): PerformanceColor {
  const { reasoning_validated, reasoning_try_count, final_answer_correct, duration_seconds, difficulty_color } = input;

  if (!reasoning_validated || !final_answer_correct) {
    return 'red';
  }

  // Time thresholds based on difficulty
  const timeThreshold = difficulty_color === 'green' ? 120 : difficulty_color === 'orange' ? 180 : 240;
  const isQuick = duration_seconds <= timeThreshold;

  if (reasoning_try_count === 1 && isQuick) {
    return 'dark_green';
  }
  if (reasoning_try_count === 1) {
    return 'light_green';
  }
  if (reasoning_try_count === 2 && final_answer_correct) {
    return 'light_green';
  }
  if (reasoning_try_count === 3 && final_answer_correct) {
    return 'yellow';
  }

  return 'orange';
}

export function performanceColorToHex(color: PerformanceColor): string {
  switch (color) {
    case 'dark_green': return '#166534';
    case 'light_green': return '#22C55E';
    case 'yellow': return '#EAB308';
    case 'orange': return '#F97316';
    case 'red': return '#EF4444';
  }
}

export function performanceColorToLabel(color: PerformanceColor): string {
  switch (color) {
    case 'dark_green': return 'Excellent';
    case 'light_green': return 'Très bien';
    case 'yellow': return 'Correct';
    case 'orange': return 'À améliorer';
    case 'red': return 'À revoir';
  }
}
