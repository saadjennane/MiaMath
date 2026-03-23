'use client';

import { useState } from 'react';

interface NumericKeypadProps {
  onSubmit: (value: number) => void;
  isDisabled?: boolean;
}

export default function NumericKeypad({ onSubmit, isDisabled }: NumericKeypadProps) {
  const [value, setValue] = useState('');

  const handleDigit = (digit: string) => {
    if (value.length < 6) setValue(prev => prev + digit);
  };

  const handleDelete = () => {
    setValue(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      onSubmit(num);
    }
  };

  return (
    <div className="w-full max-w-xs mx-auto">
      {/* Display */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 px-4 py-3 mb-4 min-h-[56px] flex items-center justify-end">
        <span className="text-3xl font-bold text-slate-800">
          {value || <span className="text-slate-300">?</span>}
        </span>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit => (
          <button
            key={digit}
            onClick={() => handleDigit(digit)}
            disabled={isDisabled}
            className="numpad-btn"
          >
            {digit}
          </button>
        ))}
        <button
          onClick={handleDelete}
          disabled={isDisabled}
          className="numpad-btn text-red-500 text-xl"
        >
          ←
        </button>
        <button
          onClick={() => handleDigit('0')}
          disabled={isDisabled}
          className="numpad-btn"
        >
          0
        </button>
        <button
          onClick={() => handleDigit('.')}
          disabled={isDisabled || value.includes('.')}
          className="numpad-btn"
        >
          ,
        </button>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={isDisabled || !value}
        className={`w-full py-4 rounded-2xl text-lg font-bold transition-all touch-target
          ${value && !isDisabled
            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-200 active:bg-indigo-600'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
      >
        Vérifier ma réponse
      </button>
    </div>
  );
}
