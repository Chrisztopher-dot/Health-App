import React, { useMemo } from 'react';
import { CheckInRecord, UserProfile } from '../../types/health';
import { MedicationSafetyService } from '../../services/medicationSafetyService';
import {
  X,
  Printer,
  Stethoscope,
  HeartPulse,
  Pill,
  Droplets,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react';

interface DoctorVisitPrepModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: CheckInRecord[];
  profile: UserProfile;
}

export const DoctorVisitPrepModal: React.FC<DoctorVisitPrepModalProps> = ({
  isOpen,
  onClose,
  history,
  profile,
}) => {
  const summary = useMemo(
    () => MedicationSafetyService.buildDoctorVisitSummary(history, profile),
    [history, profile]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-prep-title"
    >
      <div className="bg-slate-900 print:bg-white border border-slate-700 print:border-0 shadow-2xl print:shadow-none rounded-3xl print:rounded-none max-w-3xl w-full my-auto max-h-[92vh] print:max-h-none flex flex-col overflow-hidden text-white print:text-slate-900">
        {/* Header */}
        <div className="bg-slate-950 print:bg-white border-b border-slate-800 print:border-slate-300 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 print:hidden">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h2 id="doctor-prep-title" className="text-xl font-black tracking-tight">
                Clinician Visit Prep Summary
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600 font-medium">
                {profile.name} (Age {profile.age}) &bull; {summary.dateRangeLabel} ({summary.totalDays} days)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable 1-Page Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto print:overflow-visible">
          {/* Patient Quick Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
              <p className="text-[11px] font-black uppercase text-slate-400 print:text-slate-600 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
                <span>30-Day BP Average</span>
              </p>
              <p className="text-2xl font-black mt-1">
                {summary.bp.avgSystolic !== null
                  ? `${summary.bp.avgSystolic}/${summary.bp.avgDiastolic}`
                  : '—'}{' '}
                <span className="text-xs font-bold text-slate-400">mmHg</span>
              </p>
              <p className="text-xs font-semibold text-slate-300 print:text-slate-700 mt-0.5">
                {summary.bp.category} ({summary.bp.readingsCount} readings)
              </p>
            </div>

            <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
              <p className="text-[11px] font-black uppercase text-slate-400 print:text-slate-600 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5 text-emerald-400" />
                <span>Medication Adherence</span>
              </p>
              <p className="text-2xl font-black mt-1">{summary.medications.adherencePercent}%</p>
              <p className="text-xs font-semibold text-slate-300 print:text-slate-700 mt-0.5">
                {summary.medications.missedDays} missed day(s) in period
              </p>
            </div>

            <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
              <p className="text-[11px] font-black uppercase text-slate-400 print:text-slate-600 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-sky-400" />
                <span>Wellness Averages</span>
              </p>
              <p className="text-base font-black mt-1.5 leading-snug">
                Energy {summary.wellness.avgEnergy}/10 &bull; Sleep {summary.wellness.avgSleep}/10
              </p>
              <p className="text-xs font-semibold text-slate-300 print:text-slate-700 mt-0.5">
                Hydration:{' '}
                {summary.wellness.avgHydration !== null
                  ? `${summary.wellness.avgHydration} glasses/day`
                  : 'Not yet logged'}
              </p>
            </div>
          </div>

          {/* Allergies & Current Medications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
              <p className="text-xs font-black uppercase text-amber-400 print:text-slate-800 mb-2">
                Allergies & Conditions
              </p>
              <p className="text-sm font-bold">
                Allergies:{' '}
                <span className="font-medium text-slate-300 print:text-slate-700">
                  {profile.allergies?.length ? profile.allergies.join(', ') : 'None listed'}
                </span>
              </p>
              <p className="text-sm font-bold mt-1">
                Conditions:{' '}
                <span className="font-medium text-slate-300 print:text-slate-700">
                  {profile.medicalConditions?.length
                    ? profile.medicalConditions.join(', ')
                    : 'None listed'}
                </span>
              </p>
            </div>

            <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
              <p className="text-xs font-black uppercase text-emerald-400 print:text-slate-800 mb-2">
                Active Medications
              </p>
              <ul className="space-y-1 text-sm">
                {(profile.medications || [])
                  .filter((m) => m.active !== false)
                  .map((m) => (
                    <li key={m.id} className="font-semibold">
                      {m.name} {m.dosage}{' '}
                      <span className="text-xs font-normal text-slate-400 print:text-slate-600">
                        ({m.timeOfDay})
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

          {/* Missed Med Clusters & Recurring Symptoms */}
          {(summary.medications.missedClusters.length > 0 ||
            summary.wellness.recurringSymptoms.length > 0 ||
            summary.medications.refillsNeeded.length > 0) && (
            <div className="bg-amber-500/10 print:bg-amber-50 border border-amber-500/30 print:border-amber-300 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-black uppercase text-amber-300 print:text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Patterns to Review</span>
              </p>
              {summary.medications.missedClusters.length > 0 && (
                <p className="text-sm font-semibold">
                  Missed-dose clusters: {summary.medications.missedClusters.join('; ')}
                </p>
              )}
              {summary.wellness.recurringSymptoms.length > 0 && (
                <p className="text-sm font-semibold">
                  Recurring symptoms:{' '}
                  {summary.wellness.recurringSymptoms.map((s) => `${s.name} (${s.count}x)`).join(', ')}
                </p>
              )}
              {summary.medications.refillsNeeded.length > 0 && (
                <p className="text-sm font-semibold">
                  Refills needed soon: {summary.medications.refillsNeeded.join(', ')}
                </p>
              )}
            </div>
          )}

          {/* Suggested Questions for Doctor */}
          <div className="bg-slate-950 print:bg-slate-50 border border-slate-800 print:border-slate-300 rounded-2xl p-4">
            <p className="text-xs font-black uppercase text-indigo-300 print:text-indigo-900 flex items-center gap-1.5 mb-2.5">
              <HelpCircle className="w-4 h-4" />
              <span>Suggested Questions for Your Doctor</span>
            </p>
            <ol className="list-decimal list-inside space-y-2 text-sm font-medium text-slate-200 print:text-slate-800">
              {summary.questionsForDoctor.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ol>
          </div>

          <p className="text-[11px] text-slate-400 print:text-slate-500 text-center">
            Generated by MyHealthSafe on {summary.generatedAt}. Informational summary only — not a medical diagnosis.
          </p>
        </div>
      </div>
    </div>
  );
};
