import React, { useState } from 'react';
import { Brain, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';

const PROMPTS = [
  {
    category: 'Memory & Words',
    question: 'Name 3 yellow fruits you enjoy (take your time!).',
    hint: 'Examples: Banana, lemon, mango, pineapple, yellow pear.',
  },
  {
    category: 'Quick Pattern',
    question: 'What number comes next: 5, 10, 15, 20, __ ?',
    hint: 'Answer: 25 (counting by 5s).',
  },
  {
    category: 'Gentle Recall',
    question: 'Recall the last pleasant meal you had. What made it enjoyable?',
    hint: 'Engaging sensory details strengthens episodic memory.',
  },
  {
    category: 'Category Sprint',
    question: 'Think of 4 things you might pack for a sunny park picnic.',
    hint: 'Examples: Water bottle, sun hat, blanket, apples, sandwich.',
  },
  {
    category: 'Quick Math',
    question: 'If it is 10:15 AM now, what time will it be in 45 minutes?',
    hint: 'Answer: 11:00 AM.',
  },
];

const STREAK_KEY = 'health_app_brain_streak_v1';

export const DailyBrainWarmUp: React.FC = () => {
  const [idx, setIdx] = useState<number>(() => new Date().getDate() % PROMPTS.length);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STREAK_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const [completedToday, setCompletedToday] = useState<boolean>(false);

  const prompt = PROMPTS[idx];

  const handleComplete = () => {
    if (!completedToday) {
      const next = streak + 1;
      setStreak(next);
      setCompletedToday(true);
      try {
        localStorage.setItem(STREAK_KEY, String(next));
      } catch {
        // ignore
      }
    }
  };

  const handleNext = () => {
    setIdx((prev) => (prev + 1) % PROMPTS.length);
    setShowHint(false);
    setCompletedToday(false);
  };

  return (
    <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-5 sm:p-6 shadow-xl text-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black">Gentle Daily Brain Warm-Up</h3>
            <p className="text-xs text-slate-400 font-medium">
              2-minute low-pressure mental spark &bull; {prompt.category}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-200 text-xs font-black flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{streak} completed</span>
        </span>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
        <p className="text-base sm:text-lg font-black text-white leading-snug">{prompt.question}</p>
        {showHint && (
          <p className="text-sm text-indigo-200 bg-indigo-950/50 border border-indigo-500/30 rounded-xl p-3 font-medium">
            {prompt.hint}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer"
        >
          {showHint ? 'Hide Hint' : 'Show Hint / Answer'}
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Another</span>
          </button>
          <button
            type="button"
            onClick={handleComplete}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
              completedToday
                ? 'bg-emerald-700 text-emerald-100'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{completedToday ? 'Nice Work!' : 'Done'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
