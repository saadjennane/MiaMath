'use client';

import { AIAnalysisResponse } from '@/lib/types';

interface FeedbackDisplayProps {
  feedback: AIAnalysisResponse;
  tryNumber: number;
  onShowExplanation?: () => void;
}

const statusColors = {
  valid: 'bg-green-50 border-green-200 text-green-800',
  partial: 'bg-amber-50 border-amber-200 text-amber-800',
  incorrect: 'bg-red-50 border-red-200 text-red-800',
};

const statusIcons = {
  valid: '✓',
  partial: '~',
  incorrect: '✗',
};

export default function FeedbackDisplay({ feedback, tryNumber, onShowExplanation }: FeedbackDisplayProps) {
  return (
    <div className={`rounded-2xl border-2 p-4 ${statusColors[feedback.reasoning_status]}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">{statusIcons[feedback.reasoning_status]}</span>
        <div className="flex-1">
          <p className="text-base font-medium leading-relaxed">
            {feedback.feedback_message}
          </p>

          {feedback.reasoning_status === 'valid' && (
            <p className="mt-2 text-sm opacity-75">
              Tu peux maintenant donner ta réponse !
            </p>
          )}

          {tryNumber >= 3 && feedback.reasoning_status !== 'valid' && onShowExplanation && (
            <button
              onClick={onShowExplanation}
              className="mt-3 text-sm underline opacity-75 hover:opacity-100 transition-opacity"
            >
              Voir le raisonnement étape par étape
            </button>
          )}
        </div>
      </div>

      {/* Progress indicators */}
      {feedback.reasoning_status !== 'valid' && (
        <div className="mt-3 flex gap-2">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= tryNumber ? 'bg-current opacity-40' : 'bg-current opacity-10'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
