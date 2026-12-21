import React, { useState, useEffect } from 'react';
import { Droplet, Plus, Trash2 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

interface GlucoseEntry {
  id: string;
  date: string;
  valueMgDl: number;
  timing: 'fasting' | 'post_meal';
}

const STORAGE_KEY = 'health_app_glucose_v1';

export const GlucoseTracker: React.FC = () => {
  const [entries, setEntries] = useState<GlucoseEntry[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return [
      { id: 'g-1', date: '2026-12-16', valueMgDl: 108, timing: 'fasting' },
      { id: 'g-2', date: '2026-12-18', valueMgDl: 114, timing: 'fasting' },
      { id: 'g-3', date: '2026-12-20', valueMgDl: 132, timing: 'post_meal' },
    ];
  });
  const [value, setValue] = useState('');
  const [timing, setTiming] = useState<'fasting' | 'post_meal'>('fasting');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  const handleAdd = () => {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 40 || num > 600) return;
    setEntries((prev) => [
      ...prev,
      { id: `g-${Date.now()}`, date: new Date().toISOString().split('T')[0], valueMgDl: num, timing },
    ]);
    setValue('');
  };

  const getBadge = (e: GlucoseEntry) => {
    if (e.valueMgDl < 70) return { label: 'Low', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
    if (e.timing === 'fasting') {
      if (e.valueMgDl <= 125) return { label: 'In Target', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
      return { label: 'Elevated', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    }
    if (e.valueMgDl <= 180) return { label: 'In Target', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
    return { label: 'High', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
  };

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl text-white space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-400">
          <Droplet className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-black">Blood Sugar (Glucose) Tracker</h3>
          <p className="text-xs text-slate-400 font-medium">
            Fasting target: 70–125 mg/dL &bull; Post-meal target: ≤ 180 mg/dL
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="number"
          inputMode="numeric"
          placeholder="mg/dL (e.g. 112)"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-40 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:border-violet-400"
        />
        <select
          value={timing}
          onChange={(e) => setTiming(e.target.value as any)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white cursor-pointer"
        >
          <option value="fasting">Fasting</option>
          <option value="post_meal">Post-Meal</option>
        </select>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-black cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log</span>
        </button>
      </div>

      {sorted.length >= 2 && (
        <div className="h-44 w-full bg-slate-950/70 border border-slate-800 rounded-2xl p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sorted}>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[60, 220]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 12 }}
              />
              <ReferenceLine y={125} stroke="#10b981" strokeDasharray="3 3" />
              <ReferenceLine y={180} stroke="#f43f5e" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="valueMgDl" stroke="#a78bfa" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="space-y-1.5 max-h-40 overflow-y-auto">
        {[...sorted].reverse().map((entry) => {
          const badge = getBadge(entry);
          return (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-black text-white">{entry.valueMgDl} mg/dL</span>
                <span className="text-xs text-slate-400 capitalize">{entry.timing.replace('_', '-')}</span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{entry.date}</span>
                <button
                  type="button"
                  onClick={() => setEntries((prev) => prev.filter((x) => x.id !== entry.id))}
                  className="text-slate-500 hover:text-rose-400 cursor-pointer"
                  aria-label="Delete reading"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
