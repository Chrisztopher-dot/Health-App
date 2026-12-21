import React, { useState, useEffect } from 'react';
import { SpeechService } from '../../services/speechService';
import { X, Mic, MicOff, Save, NotebookPen, Trash2 } from 'lucide-react';

interface VisitRecap {
  id: string;
  date: string;
  doctor: string;
  rawNotes: string;
  takeaways: string[];
}

const STORAGE_KEY = 'health_app_visit_recaps_v1';

interface VisitRecapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VisitRecapModal: React.FC<VisitRecapModalProps> = ({ isOpen, onClose }) => {
  const [recaps, setRecaps] = useState<VisitRecap[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [doctor, setDoctor] = useState('');
  const [notes, setNotes] = useState('');
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recaps));
    } catch {
      // ignore
    }
  }, [recaps]);

  if (!isOpen) return null;

  const toggleVoice = () => {
    if (isListening) {
      SpeechService.stopListening();
      setIsListening(false);
      return;
    }
    setIsListening(true);
    SpeechService.startListening(
      (text, isFinal) => {
        if (isFinal) {
          setNotes((prev) => `${prev ? `${prev} ` : ''}${text}`);
          setIsListening(false);
        }
      },
      () => setIsListening(false),
      () => setIsListening(false)
    );
  };

  const handleSave = () => {
    if (!notes.trim()) return;
    const sentences = notes
      .split(/[.!?\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 4);
    const recap: VisitRecap = {
      id: `recap-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      doctor: doctor.trim() || 'Doctor Visit',
      rawNotes: notes.trim(),
      takeaways: sentences.slice(0, 5),
    };
    setRecaps((prev) => [recap, ...prev]);
    setDoctor('');
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full my-auto max-h-[90vh] flex flex-col overflow-hidden text-white shadow-2xl">
        <div className="bg-slate-950 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <NotebookPen className="w-6 h-6 text-indigo-400" />
            <div>
              <h2 className="text-lg font-black">Doctor Visit Audio Recap</h2>
              <p className="text-xs text-slate-400">Dictate or type key takeaways right after your appointment</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <input
            type="text"
            placeholder="Doctor or Clinic (e.g., Dr. Vance — Cardiology)"
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500"
          />

          <textarea
            rows={4}
            placeholder="Speak or type what the doctor recommended (med changes, lab tests, follow-up date)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleVoice}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Tap to Finish Speaking' : 'Dictate Recap'}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Recap</span>
            </button>
          </div>

          {recaps.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">Saved Recaps</p>
              {recaps.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-black text-white text-sm">
                      {r.doctor} <span className="text-xs font-normal text-slate-400">&bull; {r.date}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setRecaps((prev) => prev.filter((x) => x.id !== r.id))}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                    {r.takeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
