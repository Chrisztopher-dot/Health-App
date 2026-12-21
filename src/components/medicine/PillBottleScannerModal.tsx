import React, { useState } from 'react';
import { MedicationItem, TimeOfDay } from '../../types/health';
import { X, Camera, Loader2, CheckCircle2 } from 'lucide-react';

interface PillBottleScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMedication: (med: MedicationItem) => void;
}

export const PillBottleScannerModal: React.FC<PillBottleScannerModalProps> = ({
  isOpen,
  onClose,
  onAddMedication,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('Take with water');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [pillsRemaining, setPillsRemaining] = useState<string>('30');

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanning(true);
    setStatusMsg('Reading label with Gemini Vision AI…');
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result as string;
        try {
          const res = await fetch('/api/scan-pill-bottle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: dataUrl, mimeType: file.type || 'image/jpeg' }),
          });
          if (!res.ok) {
            throw new Error('Could not reach Gemini label scanner — enter details manually below.');
          }
          const json = await res.json();
          const d = json.data || {};
          if (d.name) setName(d.name);
          if (d.dosage) setDosage(d.dosage);
          if (d.instructions) setInstructions(d.instructions);
          if (d.timeOfDay) setTimeOfDay(d.timeOfDay);
          if (d.pillsRemaining) setPillsRemaining(String(d.pillsRemaining));
          setStatusMsg('✅ Label read! Review and confirm below.');
        } catch (err: any) {
          setStatusMsg(err?.message || 'Could not scan label. Enter details manually below.');
        } finally {
          setIsScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setIsScanning(false);
      setStatusMsg('Could not read image file.');
    }
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const med: MedicationItem = {
      id: `med-${Date.now()}`,
      name: name.trim(),
      dosage: dosage.trim() || 'Standard dose',
      instructions: instructions.trim() || 'Take with water',
      timeOfDay,
      active: true,
      pillsRemaining: Number(pillsRemaining) || 30,
      pillsPerDay: 1,
      refillAlertDays: 7,
    };
    onAddMedication(med);
    setName('');
    setDosage('');
    setStatusMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full my-auto overflow-hidden text-white shadow-2xl">
        <div className="bg-slate-950 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Camera className="w-6 h-6 text-emerald-400" />
            <div>
              <h2 className="text-lg font-black">Scan Pill Bottle Label</h2>
              <p className="text-xs text-slate-400">Auto-fill name, dosage & timing with AI Vision</p>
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

        <div className="p-5 space-y-4">
          <label className="block border-2 border-dashed border-emerald-500/40 bg-emerald-950/20 hover:bg-emerald-950/35 rounded-2xl p-5 text-center cursor-pointer transition-colors">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            {isScanning ? (
              <div className="flex items-center justify-center gap-2 text-emerald-300 font-bold text-sm">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Scanning label…</span>
              </div>
            ) : (
              <div className="space-y-1">
                <Camera className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-black text-white">Take Photo or Upload Label</p>
                <p className="text-xs text-slate-400">No tiny-print typing required</p>
              </div>
            )}
          </label>

          {statusMsg && (
            <p className="text-xs font-bold text-slate-200 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
              {statusMsg}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Medication Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
            />
            <input
              type="text"
              placeholder="Dosage (e.g. 10 mg)"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
            />
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
              <option value="bedtime">Bedtime</option>
            </select>
            <input
              type="number"
              placeholder="Pills in bottle"
              value={pillsRemaining}
              onChange={(e) => setPillsRemaining(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
            />
            <input
              type="text"
              placeholder="Instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={!name.trim()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-black text-sm cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Add Medication to Schedule</span>
          </button>
        </div>
      </div>
    </div>
  );
};
