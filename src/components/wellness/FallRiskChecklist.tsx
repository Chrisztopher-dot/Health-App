import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, CheckSquare, Square, RotateCcw } from 'lucide-react';

const STORAGE_KEY = 'health_app_fall_risk_v1';

const SAFETY_ITEMS = [
  { id: 'rugs', label: 'Throw rugs removed or secured with non-slip backing', tip: 'Loose rugs are a top cause of indoor trips.' },
  { id: 'lighting', label: 'Bright night-lights in hallway, bedroom, and bathroom', tip: 'Prevents night-time disorientation.' },
  { id: 'grab_bars', label: 'Grab bars installed in shower/tub and near toilet', tip: 'Supports safe transfers on wet surfaces.' },
  { id: 'cords', label: 'Electrical cords tucked away from walkways', tip: 'Keep walking paths completely clear.' },
  { id: 'footwear', label: 'Wearing supportive, non-slip shoes indoors', tip: 'Avoid walking in smooth socks or floppy slippers.' },
  { id: 'dizziness', label: 'Standing up slowly after sitting or waking up', tip: 'Reduces orthostatic blood pressure drops.' },
  { id: 'stairs', label: 'Stair handrails sturdy and clear of clutter', tip: 'Use both hands when carrying items.' },
];

export const FallRiskChecklist: React.FC = () => {
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // ignore storage quota errors
    }
  }, [checked]);

  const toggle = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const pct = Math.round((checked.length / SAFETY_ITEMS.length) * 100);
  const riskLabel =
    pct >= 85 ? 'Low Fall Risk' : pct >= 50 ? 'Moderate Risk — Review Items' : 'Higher Risk — Needs Attention';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl text-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl border ${pct >= 85 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/15 border-amber-500/30 text-amber-400'}`}>
            {pct >= 85 ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-lg font-black">Fall-Risk & Home Safety Checklist</h3>
            <p className="text-xs text-slate-400 font-medium">
              Monthly quick walkthrough &bull; {checked.length}/{SAFETY_ITEMS.length} checked ({pct}%)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-black border ${
              pct >= 85
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : pct >= 50
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            }`}
          >
            {riskLabel}
          </span>
          <button
            type="button"
            onClick={() => setChecked([])}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            title="Reset monthly checklist"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {SAFETY_ITEMS.map((item) => {
          const isDone = checked.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 transition-colors cursor-pointer ${
                isDone
                  ? 'bg-emerald-950/30 border-emerald-500/40'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              {isDone ? (
                <CheckSquare className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm font-bold ${isDone ? 'text-emerald-200 line-through' : 'text-white'}`}>
                  {item.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{item.tip}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
