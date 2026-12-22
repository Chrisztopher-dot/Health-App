import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { UserProfile } from '../../types/health';
import { t } from '../../services/i18nService';
import {
  X,
  Phone,
  ShieldAlert,
  Pill,
  Stethoscope,
  AlertTriangle,
  HeartPulse,
  UserCheck,
  Edit3,
  Droplets,
  Printer,
  QrCode,
} from 'lucide-react';

interface EmergencyIdModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onEditInSettings: () => void;
}

export const EmergencyIdModal: React.FC<EmergencyIdModalProps> = ({
  isOpen,
  onClose,
  profile,
  onEditInSettings,
}) => {
  const allergies = profile.allergies || [];
  const conditions = profile.medicalConditions || [];
  const contacts = profile.emergencyContacts || [];
  const activeMeds = (profile.medications || []).filter((m) => m.active !== false);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const lines = [
      `EMERGENCY MEDICAL ID`,
      `Name: ${profile.name} (Age ${profile.age})`,
      `Blood Type: ${profile.bloodType || 'Unknown'}`,
      `Allergies: ${allergies.length ? allergies.join(', ') : 'None listed'}`,
      `Conditions: ${conditions.length ? conditions.join(', ') : 'None listed'}`,
      `Meds: ${activeMeds.length ? activeMeds.map((m) => `${m.name} ${m.dosage}`).join('; ') : 'None listed'}`,
      contacts[0] ? `ICE: ${contacts[0].name} (${contacts[0].relationship}) ${contacts[0].phone}` : '',
      profile.primaryPhysician?.name ? `MD: ${profile.primaryPhysician.name} ${profile.primaryPhysician.phone}` : '',
      profile.advanceDirectiveNote ? `Directive: ${profile.advanceDirectiveNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    QRCode.toDataURL(lines, { width: 180, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [isOpen, profile]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-id-title"
    >
      <div className="bg-slate-900 border-2 border-rose-500 shadow-2xl rounded-3xl max-w-2xl w-full my-auto max-h-[92vh] flex flex-col overflow-hidden text-white">
        {/* High-Contrast Emergency Header */}
        <div className="bg-rose-600 px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white text-rose-600 flex items-center justify-center shadow-md flex-shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-rose-100">
                First Responder View
              </p>
              <h2
                id="emergency-id-title"
                className="text-xl sm:text-2xl font-black text-white tracking-tight"
              >
                Emergency Medical ID
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white transition-colors cursor-pointer border border-rose-400/50"
            aria-label="Close Emergency Medical ID"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Patient Identity & Blood Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Patient Name & Age
              </p>
              <p className="text-2xl font-black text-white mt-0.5 leading-tight">
                {profile.name}
              </p>
              <p className="text-sm font-semibold text-slate-300 mt-1">
                Age {profile.age} &bull; Target BP: {profile.targetSystolicMin}–{profile.targetSystolicMax} / {profile.targetDiastolicMin}–{profile.targetDiastolicMax} mmHg
              </p>
            </div>
            <div className="bg-rose-500/15 border-2 border-rose-500/60 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
              <div className="flex items-center gap-1.5 text-rose-300 text-xs font-black uppercase tracking-wider">
                <Droplets className="w-4 h-4" />
                <span>Blood Type</span>
              </div>
              <p className="text-3xl font-black text-white mt-1">
                {profile.bloodType || 'Unknown'}
              </p>
            </div>
          </div>

          {/* Allergies (High Visibility) */}
          <div className="bg-amber-500/10 border-2 border-amber-400/60 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-amber-300 font-black uppercase tracking-wider text-xs mb-2.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Known Allergies</span>
            </div>
            {allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {allergies.map((allergy, idx) => (
                  <span
                    key={`${allergy}-${idx}`}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-sm shadow-sm"
                  >
                    {allergy}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm font-semibold text-slate-200">
                No known allergies listed. Update in Settings if applicable.
              </p>
            )}
          </div>

          {/* Medical Conditions */}
          {conditions.length > 0 && (
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-cyan-300 font-black uppercase tracking-wider text-xs mb-2.5">
                <HeartPulse className="w-4 h-4" />
                <span>Medical Conditions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {conditions.map((condition, idx) => (
                  <span
                    key={`${condition}-${idx}`}
                    className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-600 text-white font-bold text-sm"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Current Medications */}
          <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 text-emerald-300 font-black uppercase tracking-wider text-xs">
                <Pill className="w-4 h-4" />
                <span>Current Medications ({activeMeds.length})</span>
              </div>
            </div>
            {activeMeds.length > 0 ? (
              <ul className="divide-y divide-slate-800">
                {activeMeds.map((med) => (
                  <li
                    key={med.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-black text-white text-base leading-snug">
                        {med.name}{' '}
                        <span className="text-emerald-300 font-bold">{med.dosage}</span>
                      </p>
                      <p className="text-xs text-slate-400 font-medium">
                        {med.instructions}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold capitalize flex-shrink-0">
                      {med.timeOfDay}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-300 font-medium">
                No medications listed.
              </p>
            )}
          </div>

          {/* Emergency Contacts */}
          <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-rose-300 font-black uppercase tracking-wider text-xs mb-2.5">
              <UserCheck className="w-4 h-4" />
              <span>Emergency Contacts</span>
            </div>
            {contacts.length > 0 ? (
              <div className="space-y-2.5">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3"
                  >
                    <div>
                      <p className="font-black text-white text-base">{contact.name}</p>
                      <p className="text-xs text-slate-400 font-semibold">
                        {contact.relationship}
                      </p>
                    </div>
                    <a
                      href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-colors shadow-sm"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{contact.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-300 font-medium">
                No emergency contacts added yet.
              </p>
            )}
          </div>

          {/* Primary Physician */}
          <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-indigo-300 font-black uppercase tracking-wider text-xs mb-2.5">
              <Stethoscope className="w-4 h-4" />
              <span>Primary Physician</span>
            </div>
            {profile.primaryPhysician?.name ? (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div>
                  <p className="font-black text-white text-base">
                    {profile.primaryPhysician.name}
                  </p>
                  {profile.primaryPhysician.clinic && (
                    <p className="text-xs text-slate-400 font-semibold">
                      {profile.primaryPhysician.clinic}
                    </p>
                  )}
                </div>
                {profile.primaryPhysician.phone && (
                  <a
                    href={`tel:${profile.primaryPhysician.phone.replace(/[^+\d]/g, '')}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm transition-colors shadow-sm"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{profile.primaryPhysician.phone}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-300 font-medium">
                No primary physician added yet.
              </p>
            )}
          </div>

          {/* Pharmacy, Insurance & Advance Directive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-black uppercase tracking-wider text-teal-300">
                Preferred Pharmacy
              </p>
              <p className="text-sm font-black text-white">
                {profile.pharmacy?.name || 'Not added'}
              </p>
              {profile.pharmacy?.address && (
                <p className="text-xs text-slate-400">{profile.pharmacy.address}</p>
              )}
              {profile.pharmacy?.phone && (
                <a
                  href={`tel:${profile.pharmacy.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-teal-300 hover:underline pt-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{profile.pharmacy.phone}</span>
                </a>
              )}
            </div>
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-black uppercase tracking-wider text-sky-300">
                Insurance
              </p>
              <p className="text-sm font-black text-white">
                {profile.insurance?.provider || 'Not added'}
              </p>
              {profile.insurance?.memberId && (
                <p className="text-xs text-slate-300 font-semibold">
                  Member ID: {profile.insurance.memberId}
                </p>
              )}
              {profile.insurance?.groupId && (
                <p className="text-xs text-slate-400">Group: {profile.insurance.groupId}</p>
              )}
            </div>
          </div>

          {profile.advanceDirectiveNote && (
            <div className="bg-slate-950 border border-slate-700 rounded-2xl p-4">
              <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                Advance Directive Note
              </p>
              <p className="text-sm text-slate-200 font-medium">{profile.advanceDirectiveNote}</p>
            </div>
          )}

          {/* Scannable Emergency QR Code */}
          {qrDataUrl && (
            <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={qrDataUrl}
                alt="Emergency Medical ID QR Code"
                className="w-28 h-28 rounded-xl bg-white p-1.5 border border-slate-700 flex-shrink-0"
              />
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
                  <QrCode className="w-4 h-4" />
                  <span>{t(profile.language, 'scannableQrCard')}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  First responders or family can scan this QR code with any phone camera to view your blood type, allergies, active medications, and emergency contacts — even offline.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 border-t border-slate-800 px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditInSettings();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t(profile.language, 'printCard')}</span>
          </button>
          </div>
          <a
            href="tel:911"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm transition-colors shadow-md"
          >
            <Phone className="w-4 h-4" />
            <span>Call 911</span>
          </a>
        </div>
      </div>
    </div>
  );
};
