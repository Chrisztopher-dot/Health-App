import React from 'react';
import { FallRiskChecklist } from './FallRiskChecklist';
import { DailyBrainWarmUp } from './DailyBrainWarmUp';
import { SocialConnectionCard } from './SocialConnectionCard';
import { ShieldCheck } from 'lucide-react';

export const WellnessHub: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-fadeIn">
      <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-indigo-950/60 border border-emerald-500/30 rounded-3xl p-5 sm:p-7 shadow-xl text-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Safety & Daily Wellness Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              Home fall prevention, gentle cognitive warm-ups, and staying socially connected.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DailyBrainWarmUp />
        <SocialConnectionCard />
      </div>

      <FallRiskChecklist />
    </div>
  );
};
