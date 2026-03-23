'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Problem, AIAnalysisResponse, AIFeedback, PerformanceColor } from '@/lib/types';
import { calculatePerformanceColor } from '@/lib/performance';
import { createClient } from '@/lib/supabase/client';
import Header from '@/components/Header';
import VoiceRecorder from '@/components/VoiceRecorder';
import FeedbackDisplay from '@/components/FeedbackDisplay';
import NumericKeypad from '@/components/NumericKeypad';
import PerformanceBadge from '@/components/PerformanceBadge';

type Phase = 'reading' | 'reasoning' | 'feedback' | 'answer' | 'result';

interface Props {
  problem: Problem;
  childId: string | null;
}

export default function ProblemSolver({ problem, childId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const startTimeRef = useRef(Date.now());

  const [phase, setPhase] = useState<Phase>('reading');
  const [tryNumber, setTryNumber] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<AIAnalysisResponse | null>(null);
  const [feedbackHistory, setFeedbackHistory] = useState<AIFeedback[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [finalResult, setFinalResult] = useState<{
    correct: boolean;
    answer: number;
    performanceColor: PerformanceColor;
    duration: number;
  } | null>(null);

  const handleTranscript = (text: string) => {
    if (text) {
      setTranscript(text);
      setPhase('feedback');
      // Auto-trigger analysis
      analyzeReasoningWithTranscript(text);
    }
  };

  const analyzeReasoningWithTranscript = async (transcriptText?: string) => {
    const text = transcriptText || transcript;
    if (!text) return;
    setIsAnalyzing(true);
    setFeedback(null);
    const currentTry = tryNumber + 1;
    setTryNumber(currentTry);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          statement: problem.statement,
          useful_numbers: problem.useful_numbers,
          distracting_numbers: problem.distracting_numbers,
          operation_type: problem.operation_type,
          expected_reasoning: problem.expected_reasoning,
          child_transcript: text,
          try_number: currentTry,
        }),
      });

      if (!response.ok) throw new Error('Analysis failed');

      const analysis: AIAnalysisResponse = await response.json();
      setFeedback(analysis);

      const feedbackEntry: AIFeedback = {
        ...analysis,
        try_number: currentTry,
        timestamp: new Date().toISOString(),
      };
      setFeedbackHistory(prev => [...prev, feedbackEntry]);

      if (analysis.can_unlock_result) {
        setPhase('answer');
      }
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeReasoning = () => analyzeReasoningWithTranscript();

  const handleAnswer = async (answer: number) => {
    const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const correct = Math.abs(answer - problem.final_answer) < 0.01;

    const performanceColor = calculatePerformanceColor({
      reasoning_validated: true,
      reasoning_try_count: tryNumber,
      final_answer_correct: correct,
      duration_seconds: duration,
      difficulty_color: problem.difficulty_color,
    });

    setFinalResult({ correct, answer, performanceColor, duration });
    setPhase('result');

    // Save attempt to Supabase
    if (childId) {
      await supabase.from('attempts').insert({
        child_id: childId,
        problem_id: problem.id,
        started_at: new Date(startTimeRef.current).toISOString(),
        completed_at: new Date().toISOString(),
        duration_seconds: duration,
        reasoning_try_count: tryNumber,
        reasoning_validated: true,
        reasoning_transcript: transcript,
        final_answer_given: answer,
        final_answer_correct: correct,
        performance_color: performanceColor,
        ai_feedback_log: feedbackHistory,
      });
    }
  };

  const retryReasoning = () => {
    if (tryNumber < 3) {
      setTranscript('');
      setFeedback(null);
      setPhase('reasoning');
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m} min ${s} s` : `${s} s`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Problem statement - always visible */}
      <div className="px-4 py-4 bg-white border-b border-slate-100">
        <div className="flex items-center gap-2 mb-2">
          <span className={`diff-${problem.difficulty_color} text-xs font-medium px-2.5 py-1 rounded-full`}>
            {problem.difficulty_color === 'green' ? 'Facile' : problem.difficulty_color === 'orange' ? 'Moyen' : 'Difficile'}
          </span>
          <span className="text-xs text-slate-400">{problem.title}</span>
        </div>
        <p className="text-lg leading-relaxed font-medium text-slate-800">
          {problem.statement}
        </p>
      </div>

      {/* Main content area */}
      <div className="flex-1 px-4 py-6">

        {/* Phase: Reading */}
        {phase === 'reading' && (
          <div className="flex flex-col items-center gap-6 pt-8">
            <p className="text-center text-slate-600">
              Lis bien le problème, puis explique comment tu vas le résoudre.
            </p>
            <button
              onClick={() => setPhase('reasoning')}
              className="w-full max-w-xs py-4 bg-indigo-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-indigo-200 active:bg-indigo-600 transition-colors touch-target"
            >
              Expliquer mon raisonnement
            </button>
          </div>
        )}

        {/* Phase: Reasoning (voice recording) */}
        {phase === 'reasoning' && (
          <div className="flex flex-col items-center gap-4">
            <p className="text-center text-slate-600 text-sm">
              Explique à voix haute comment tu vas résoudre ce problème.
            </p>
            <VoiceRecorder onTranscript={handleTranscript} />
          </div>
        )}

        {/* Phase: Feedback */}
        {phase === 'feedback' && (
          <div className="space-y-4">
            {/* Transcript */}
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs text-slate-400 mb-1">Tu as dit :</p>
              <p className="text-sm text-slate-700 italic">"{transcript}"</p>
            </div>

            {/* Analyze button or feedback */}
            {!feedback && !isAnalyzing && (
              <button
                onClick={analyzeReasoning}
                className="w-full py-4 bg-indigo-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-indigo-200 active:bg-indigo-600 transition-colors touch-target"
              >
                Vérifier mon raisonnement
              </button>
            )}

            {isAnalyzing && (
              <div className="flex flex-col items-center gap-3 py-6">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-slate-500">Je vérifie ton raisonnement...</p>
              </div>
            )}

            {feedback && (
              <>
                <FeedbackDisplay
                  feedback={feedback}
                  tryNumber={tryNumber}
                  onShowExplanation={() => setShowExplanation(true)}
                />

                {showExplanation && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4">
                    <p className="text-sm font-medium text-blue-800 mb-2">Voici comment raisonner :</p>
                    <p className="text-sm text-blue-700 leading-relaxed">{problem.explanation}</p>
                  </div>
                )}

                {/* Actions after feedback */}
                {feedback.can_unlock_result ? (
                  <button
                    onClick={() => setPhase('answer')}
                    className="w-full py-4 bg-green-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-green-200 active:bg-green-600 transition-colors touch-target"
                  >
                    Donner ma réponse
                  </button>
                ) : tryNumber < 3 ? (
                  <button
                    onClick={retryReasoning}
                    className="w-full py-4 bg-indigo-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-indigo-200 active:bg-indigo-600 transition-colors touch-target"
                  >
                    Réessayer ({tryNumber}/3)
                  </button>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-slate-500 mb-3">Tu as utilisé tes 3 essais.</p>
                    <button
                      onClick={() => setPhase('answer')}
                      className="w-full py-4 bg-amber-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-amber-200 active:bg-amber-600 transition-colors touch-target"
                    >
                      Donner ma réponse quand même
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Phase: Answer */}
        {phase === 'answer' && (
          <div className="space-y-4">
            <p className="text-center text-slate-600 font-medium">
              Entre ta réponse :
            </p>
            <NumericKeypad onSubmit={handleAnswer} />
          </div>
        )}

        {/* Phase: Result */}
        {phase === 'result' && finalResult && (
          <div className="space-y-6 pt-4">
            {/* Result card */}
            <div className={`rounded-2xl p-6 text-center ${
              finalResult.correct ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
            }`}>
              <p className="text-4xl mb-3">{finalResult.correct ? '✓' : '✗'}</p>
              <p className="text-xl font-bold mb-1">
                {finalResult.correct ? 'Bravo !' : 'Pas tout à fait...'}
              </p>
              {!finalResult.correct && (
                <p className="text-slate-600">
                  La bonne réponse était <span className="font-bold">{problem.final_answer}</span>
                </p>
              )}
              <p className="text-sm text-slate-500 mt-1">
                Tu as répondu : {finalResult.answer}
              </p>
            </div>

            {/* Stats */}
            <div className="flex justify-center">
              <PerformanceBadge color={finalResult.performanceColor} size="lg" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-3 text-center border border-slate-100">
                <p className="text-xs text-slate-400">Temps</p>
                <p className="text-lg font-bold text-slate-700">{formatDuration(finalResult.duration)}</p>
              </div>
              <div className="bg-white rounded-xl p-3 text-center border border-slate-100">
                <p className="text-xs text-slate-400">Essais raisonnement</p>
                <p className="text-lg font-bold text-slate-700">{tryNumber}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <button
                onClick={() => router.push('/')}
                className="w-full py-4 bg-indigo-500 text-white text-lg font-bold rounded-2xl shadow-lg shadow-indigo-200 active:bg-indigo-600 transition-colors touch-target"
              >
                Retour à la liste
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
