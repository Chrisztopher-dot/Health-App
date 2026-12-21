import React, { useMemo, useState } from 'react';
import { CheckInRecord, UserProfile } from '../../types/health';
import { MedicationSafetyService } from '../../services/medicationSafetyService';
import {
  X,
  Copy,
  Check,
  Download,
  Share2,
  ShieldCheck,
  AlertTriangle,
  HeartHandshake,
} from 'lucide-react';

interface CaregiverDigestModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: CheckInRecord[];
  profile: UserProfile;
}

export const CaregiverDigestModal: React.FC<CaregiverDigestModalProps> = ({
  isOpen,
  onClose,
  history,
  profile,
}) => {
  const [copied, setCopied] = useState(false);

  const digest = useMemo(
    () => MedicationSafetyService.buildCaregiverWeeklyDigest(history, profile),
    [history, profile]
  );

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(digest.plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownload = () => {
    const blob = new Blob([digest.plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly_wellness_digest_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Weekly Wellness Digest — ${profile.name}`,
          text: digest.plainText,
        });
      } catch {
        // User canceled share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="caregiver-digest-title"
    >
      <div className="bg-slate-900 border border-slate-700 shadow-2xl rounded-3xl max-w-xl w-full my-auto overflow-hidden text-white">
        <div className="bg-slate-950 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h2 id="caregiver-digest-title" className="text-lg font-black">
                Caregiver Weekly Digest
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                Optional, privacy-first summary for family peace of mind
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Status Banner */}
          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 ${
              digest.hasCriticalAlert
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {digest.hasCriticalAlert ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="text-sm font-semibold">
              {digest.hasCriticalAlert
                ? `Alert Triggered: ${digest.alertHeadline}`
                : 'Steady week — no critical alerts triggered.'}
            </div>
          </div>

          {/* Preview */}
          <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm font-mono whitespace-pre-wrap text-slate-200 leading-relaxed max-h-64 overflow-y-auto">
            {digest.plainText}
          </pre>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
