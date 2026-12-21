import React from 'react';
import { Droplets, Plus, Minus } from 'lucide-react';

interface HydrationQuickCardProps {
  glasses: number;
  goal?: number;
  onChange: (nextGlasses: number) => void;
}

export const HydrationQuickCard: React.FC<HydrationQuickCardProps> = ({
  glasses,
  goal = 8,
  onChange,
}) => {
  const pct = Math.min(100, Math.round((glasses / goal) * 100));

  return (
    <div className="bg-slate-900/90 border border-sky-500/30 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-wrap items-center justify-between gap-4 text-white">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center flex-shrink-0">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-black text-white leading-tight">
            Daily Hydration:{' '}
            <span className="text-sky-300">
              {glasses} / {goal} glasses
            </span>
          </p>
          <p className="text-xs text-slate-400 font-medium">
            {glasses >= goal
              ? 'Great job staying hydrated today!'
              : 'Mild dehydration can cause dizziness & fatigue.'}
          </p>
          <div className="w-40 sm:w-52 h-2 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-sky-400 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, glasses - 1))}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer transition-colors"
          aria-label="Remove one glass of water"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.min(20, glasses + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-sm cursor-pointer transition-colors shadow-md"
          aria-label="Add one glass of water"
        >
          <Plus className="w-4 h-4" />
          <span>+1 Glass</span>
        </button>
      </div>
    </div>
  );
};
