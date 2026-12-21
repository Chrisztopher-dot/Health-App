import React, { useState, useEffect } from 'react';
import { PhoneCall, Users, Plus, Heart } from 'lucide-react';

interface SocialEntry {
  id: string;
  date: string;
  who: string;
  type: 'call' | 'visit' | 'group';
}

const STORAGE_KEY = 'health_app_social_log_v1';

export const SocialConnectionCard: React.FC = () => {
  const [entries, setEntries] = useState<SocialEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [who, setWho] = useState('');
  const [type, setType] = useState<'call' | 'visit' | 'group'>('call');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recentCount = entries.filter((e) => new Date(e.date) >= weekAgo).length;
  const goal = 3;

  const handleAdd = () => {
    if (!who.trim()) return;
    const entry: SocialEntry = {
      id: `soc-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      who: who.trim(),
      type,
    };
    setEntries((prev) => [entry, ...prev].slice(0, 30));
    setWho('');
  };

  return (
    <div className="bg-slate-900/90 border border-rose-500/30 rounded-3xl p-5 sm:p-6 shadow-xl text-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black">Social Connection Check</h3>
            <p className="text-xs text-slate-400 font-medium">
              {recentCount}/{goal} connections this week &bull; Staying connected boosts mood & heart health
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-black border ${
            recentCount >= goal
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
          }`}
        >
          {recentCount >= goal ? 'Great Week!' : 'Call a Friend Today?'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={who}
          onChange={(e) => setWho(e.target.value)}
          placeholder="Who did you connect with? (e.g. Sarah)"
          className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as any)}
          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white cursor-pointer"
        >
          <option value="call">Phone Call</option>
          <option value="visit">In-Person Visit</option>
          <option value="group">Group Outing</option>
        </select>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-black cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log</span>
        </button>
      </div>

      {entries.length > 0 && (
        <ul className="space-y-2 max-h-40 overflow-y-auto">
          {entries.slice(0, 6).map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm"
            >
              <span className="flex items-center gap-2 font-bold text-white">
                {entry.type === 'call' ? (
                  <PhoneCall className="w-4 h-4 text-sky-400" />
                ) : (
                  <Heart className="w-4 h-4 text-rose-400" />
                )}
                <span>{entry.who}</span>
                <span className="text-xs text-slate-400 font-medium capitalize">({entry.type})</span>
              </span>
              <span className="text-xs text-slate-400">{entry.date}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
