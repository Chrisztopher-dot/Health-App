import React, { useState } from 'react';
import { CheckInRecord, HealthMood, MedicationStatus, UserProfile } from '../../types/health';
import { t } from '../../services/i18nService';
import {
  Smile,
  Meh,
  Frown,
  CheckCircle2,
  MessageSquare,
  ChevronRight,
  Zap,
  HeartPulse,
  Pill,
} from 'lucide-react';

interface ExpressCheckInCardProps {
  profile: UserProfile;
  onComplete: (record: CheckInRecord) => void;
  onOpenFullCheckIn: () => void;
}

const COMMON_SYMPTOMS = [
  'Dizziness',
  'Fatigue',
  'Headache',
  'Shortness of breath',
  'Joint pain',
  'Nausea',
  'Poor sleep',
];

export const ExpressCheckInCard: React.FC<ExpressCheckInCardProps> = ({
  profile,
  onComplete,
  onOpenFullCheckIn,
}) => {
  const [selectedOff, setSelectedOff] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [painLevel, setPainLevel] = useState<number>(3);
  const [medStatus, setMedStatus] = useState<MedicationStatus>('taken');
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const userFirst = profile.name ? profile.name.trim().split(' ')[0] : 'Friend';

  const buildRecord = (mood: HealthMood): CheckInRecord => {
    const today = new Date().toISOString().split('T')[0];
    const sysNum = Number(systolic);
    const diaNum = Number(diastolic);
    const hasBp = Number.isFinite(sysNum) && sysNum > 50 && Number.isFinite(diaNum) && diaNum > 30;

    return {
      id: `checkin-express-${Date.now()}`,
      date: today,
      timestamp: new Date().toISOString(),
      mood,
      energyLevel: mood === 'very_good' ? 8 : mood === 'okay' ? 6 : 4,
      sleepQuality: mood === 'very_good' ? 8 : mood === 'okay' ? 6 : 5,
      painLevel: mood === 'very_good' ? 0 : mood === 'okay' ? 1 : painLevel,
      bloodPressure: hasBp
        ? { measured: true, systolic: sysNum, diastolic: diaNum }
        : { measured: false },
      medicationStatus: mood === 'not_great' ? medStatus : 'taken',
      symptoms: mood === 'not_great' ? selectedSymptoms : [],
      dailyNotes:
        mood === 'very_good'
          ? 'Express check-in: Feeling great today.'
          : mood === 'okay'
          ? 'Express check-in: Feeling okay today.'
          : notes.trim() || 'Express check-in: Feeling off today.',
      inputMode: 'standard',
    };
  };

  const handleToggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  return (
    <section
      className="bg-slate-900/90 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-xl text-white"
      aria-label="Express Morning Check-In"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
              {t(profile.language, 'expressTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              {userFirst}: {t(profile.language, 'expressSubtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenFullCheckIn}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t(profile.language, 'fullVoiceCheckIn')}</span>
        </button>
      </div>

      {/* 3 Big Senior-Friendly Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onComplete(buildRecord('very_good'))}
          className="min-h-[84px] rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white p-4 flex items-center justify-between gap-3 transition-all shadow-lg border border-emerald-400/40 cursor-pointer"
        >
          <div className="flex items-center gap-3 text-left">
            <Smile className="w-9 h-9 flex-shrink-0" />
            <div>
              <span className="block text-lg font-black leading-tight">{t(profile.language, 'feelingGreat')}</span>
              <span className="block text-xs font-semibold text-emerald-100">1-tap check-in</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 flex-shrink-0 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => onComplete(buildRecord('okay'))}
          className="min-h-[84px] rounded-2xl bg-sky-600 hover:bg-sky-500 active:scale-[0.99] text-white p-4 flex items-center justify-between gap-3 transition-all shadow-lg border border-sky-400/40 cursor-pointer"
        >
          <div className="flex items-center gap-3 text-left">
            <Meh className="w-9 h-9 flex-shrink-0" />
            <div>
              <span className="block text-lg font-black leading-tight">{t(profile.language, 'okay')}</span>
              <span className="block text-xs font-semibold text-sky-100">1-tap check-in</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 flex-shrink-0 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => setSelectedOff((prev) => !prev)}
          className={`min-h-[84px] rounded-2xl active:scale-[0.99] text-white p-4 flex items-center justify-between gap-3 transition-all shadow-lg border cursor-pointer ${
            selectedOff
              ? 'bg-amber-600 border-amber-300 ring-2 ring-amber-400/60'
              : 'bg-amber-700/90 hover:bg-amber-600 border-amber-400/40'
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            <Frown className="w-9 h-9 flex-shrink-0" />
            <div>
              <span className="block text-lg font-black leading-tight">{t(profile.language, 'off')}</span>
              <span className="block text-xs font-semibold text-amber-100">Quick follow-up</span>
            </div>
          </div>
          <ChevronRight
            className={`w-5 h-5 flex-shrink-0 transition-transform ${selectedOff ? 'rotate-90' : ''}`}
          />
        </button>
      </div>

      {/* Expandable Follow-Up When Tapping "Off" */}
      {selectedOff && (
        <div className="mt-5 pt-5 border-t border-slate-700/80 space-y-4 animate-fadeIn">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-amber-300 mb-2">
              What feels off today? (tap any that apply)
            </p>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map((symptom) => {
                const active = selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => handleToggleSymptom(symptom)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-800 text-slate-200 border-slate-600 hover:bg-slate-700'
                    }`}
                  >
                    {symptom}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Pain Level */}
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="express-pain-range"
                  className="text-xs font-black uppercase tracking-wider text-slate-300"
                >
                  Pain Level
                </label>
                <span className="text-sm font-black text-amber-300">{painLevel} / 10</span>
              </div>
              <input
                id="express-pain-range"
                type="range"
                min={0}
                max={10}
                value={painLevel}
                onChange={(e) => setPainLevel(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Medication Status */}
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-3.5">
              <p className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
                <Pill className="w-3.5 h-3.5 text-emerald-400" />
                <span>Medications</span>
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['taken', 'not_yet', 'missed'] as MedicationStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setMedStatus(status)}
                    className={`py-1.5 rounded-lg text-xs font-bold capitalize border cursor-pointer transition-colors ${
                      medStatus === status
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {status === 'not_yet' ? 'Not yet' : status}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Blood Pressure */}
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-3.5">
              <p className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
                <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
                <span>BP (Optional)</span>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="Sys"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm font-bold focus:outline-none focus:border-emerald-500"
                />
                <span className="text-slate-400 font-black">/</span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="Dia"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="express-notes" className="sr-only">
              Short note about how you feel
            </label>
            <input
              id="express-notes"
              type="text"
              placeholder="Optional note (e.g., felt lightheaded after standing up)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenFullCheckIn}
              className="text-xs font-bold text-slate-300 hover:text-white underline cursor-pointer"
            >
              Talk it through with AI Voice Check-In instead
            </button>
            <button
              type="button"
              onClick={() => onComplete(buildRecord('not_great'))}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-colors shadow-lg cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Check-In</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
