// Difficulty levels
export type DifficultyColor = 'green' | 'orange' | 'red';
export type OperationType = 'addition' | 'subtraction' | 'mixed' | 'multiplication' | 'division';
export type PerformanceColor = 'dark_green' | 'light_green' | 'yellow' | 'orange' | 'red';
export type ReasoningStatus = 'valid' | 'partial' | 'incorrect';

// Database types
export interface Problem {
  id: string;
  title: string;
  statement: string;
  grade_level: string;
  difficulty: string;
  difficulty_color: DifficultyColor;
  operation_type: OperationType;
  useful_numbers: number[];
  distracting_numbers: number[];
  expected_reasoning: string;
  final_answer: number;
  hint_1: string | null;
  hint_2: string | null;
  explanation: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Child {
  id: string;
  first_name: string;
  level: string;
  avatar_color: string;
  created_at: string;
}

export interface Attempt {
  id: string;
  child_id: string;
  problem_id: string;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
  reasoning_try_count: number;
  reasoning_validated: boolean;
  reasoning_transcript: string | null;
  final_answer_given: number | null;
  final_answer_correct: boolean | null;
  performance_color: PerformanceColor | null;
  ai_feedback_log: AIFeedback[];
  created_at: string;
}

// AI Analysis types
export interface AIFeedback {
  try_number: number;
  reasoning_status: ReasoningStatus;
  identified_goal_correctly: boolean;
  identified_useful_numbers_correctly: boolean;
  ignored_distractors_correctly: boolean;
  operation_logic_correct: boolean;
  feedback_message: string;
  can_unlock_result: boolean;
  timestamp: string;
}

export interface AIAnalysisRequest {
  statement: string;
  useful_numbers: number[];
  distracting_numbers: number[];
  operation_type: OperationType;
  expected_reasoning: string;
  child_transcript: string;
  try_number: number;
}

export interface AIAnalysisResponse {
  reasoning_status: ReasoningStatus;
  identified_goal_correctly: boolean;
  identified_useful_numbers_correctly: boolean;
  ignored_distractors_correctly: boolean;
  operation_logic_correct: boolean;
  feedback_message: string;
  can_unlock_result: boolean;
}

// UI state types
export type ProblemStatus = 'not_started' | 'in_progress' | 'completed';

export interface ProblemWithStatus extends Problem {
  status: ProblemStatus;
  last_performance_color?: PerformanceColor;
  attempt_count: number;
}

// Stats
export interface ChildStats {
  total_problems: number;
  dark_green_count: number;
  light_green_count: number;
  yellow_count: number;
  orange_count: number;
  red_count: number;
  average_time: number;
  problems_to_review: number;
}
