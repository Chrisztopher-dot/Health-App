import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Plus, Trash2, Syringe } from 'lucide-react';

interface LockerItem {
  id: string;
  kind: 'lab' | 'vaccine';
  name: string;
  valueOrStatus: string;
  date: string;
  nextDue?: string;
}

const STORAGE_KEY = 'health_app_lab_vaccine_locker_v1';

export const LabAndVaccineLocker: React.FC = () => {
  const [items, setItems] = useState<LockerItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return [
      { id: 'lv-1', kind: 'lab', name: 'Hemoglobin A1C', valueOrStatus: '6.2%', date: '2026-09-10', nextDue: '2027-03-10' },
      { id: 'lv-2', kind: 'lab', name: 'Potassium (K+)', valueOrStatus: '4.3 mEq/L', date: '2026-09-10', nextDue: '2027-03-10' },
      { id: 'lv-3', kind: 'vaccine', name: 'Seasonal Flu Shot', valueOrStatus: 'Completed', date: '2026-10-05', nextDue: '2027-10-05' },
    ];
  });

  const [kind, setKind] = useState<'lab' | 'vaccine'>('lab');
  const [name, setName] = useState('');
  const [valueOrStatus, setValueOrStatus] = useState('');
  const [nextDue, setNextDue] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const handleAdd = () => {
    if (!name.trim()) return;
    setItems((prev) => [
      {
        id: `lv-${Date.now()}`,
        kind,
        name: name.trim(),
        valueOrStatus: valueOrStatus.trim() || (kind === 'vaccine' ? 'Completed' : 'Recorded'),
        date: new Date().toISOString().split('T')[0],
        nextDue: nextDue || undefined,
      },
      ...prev,
    ]);
    setName('');
    setValueOrStatus('');
    setNextDue('');
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl text-white space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-black">Lab Results & Immunization Locker</h3>
          <p className="text-xs text-slate-400 font-medium">
            Keep A1C, potassium, cholesterol, and vaccine due dates in one place
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as any)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white cursor-pointer"
        >
          <option value="lab">Lab Result</option>
          <option value="vaccine">Vaccine</option>
        </select>
        <input
          type="text"
          placeholder={kind === 'lab' ? 'Test (e.g. A1C)' : 'Vaccine (e.g. Shingles)'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500"
        />
        <input
          type="text"
          placeholder={kind === 'lab' ? 'Value (e.g. 6.1%)' : 'Status (Completed)'}
          value={valueOrStatus}
          onChange={(e) => setValueOrStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-black cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm"
          >
            <div className="flex items-center gap-2.5">
              {item.kind === 'vaccine' ? (
                <Syringe className="w-4 h-4 text-emerald-400" />
              ) : (
                <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
              )}
              <div>
                <p className="font-bold text-white">
                  {item.name}{' '}
                  <span className="text-cyan-300 font-black">{item.valueOrStatus}</span>
                </p>
                <p className="text-xs text-slate-400">
                  Date: {item.date}
                  {item.nextDue ? ` • Next due: ${item.nextDue}` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              className="text-slate-500 hover:text-rose-400 cursor-pointer"
              aria-label="Remove entry"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
