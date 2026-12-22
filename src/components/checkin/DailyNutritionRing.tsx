import React, { useMemo } from 'react';
import { CheckInRecord, ScannedFoodResult } from '../../types/health';
import { Droplets, Camera, Flame, AlertTriangle } from 'lucide-react';

const SCAN_HISTORY_KEY = 'health_app_food_scan_history_v1';

function readTodayScans(): ScannedFoodResult[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(SCAN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const todayPrefix = new Date().toISOString().split('T')[0];
    return parsed.filter((s: ScannedFoodResult) => s.timestamp?.startsWith(todayPrefix));
  } catch {
    return [];
  }
}

interface DailyNutritionRingProps {
  todayRecord: CheckInRecord | null;
  onScanFood?: () => void;
}

const RingGauge: React.FC<{
  label: string;
  valueLabel: string;
  subLabel: string;
  percent: number;
  color: string;
}> = ({ label, valueLabel, subLabel, percent, color }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-black text-white">{Math.round(clamped)}%</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs font-black text-white">{label}</div>
        <div className="text-[11px] font-bold text-slate-300">{valueLabel}</div>
        <div className="text-[10px] text-slate-500 font-semibold">{subLabel}</div>
      </div>
    </div>
  );
};

export const DailyNutritionRing: React.FC<DailyNutritionRingProps> = ({
  todayRecord,
  onScanFood,
}) => {
  const stats = useMemo(() => {
    const scans = readTodayScans();
    const totalSodiumMg = scans.reduce(
      (sum, s) => sum + (s.sodiumMg || 0) * (s.portionMultiplier || 1),
      0
    );
    const totalCalories = scans.reduce(
      (sum, s) => sum + (s.calories || 0) * (s.portionMultiplier || 1),
      0
    );
    const hydration = todayRecord?.hydrationGlasses ?? 0;

    return {
      mealsCount: scans.length,
      sodiumMg: Math.round(totalSodiumMg),
      calories: Math.round(totalCalories),
      hydration,
    };
  }, [todayRecord?.hydrationGlasses]);

  const sodiumLimit = 1500;
  const calorieGoal = 1800;
  const hydrationGoal = 8;
  const highSodium = stats.sodiumMg > sodiumLimit;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-white text-base">Today&apos;s Nutrition &amp; Hydration Budget</h3>
            <p className="text-xs text-slate-400 font-semibold">
              {stats.mealsCount === 0
                ? 'Scan a meal to track daily sodium & calories automatically'
                : `${stats.mealsCount} scanned ${stats.mealsCount === 1 ? 'meal' : 'meals'} logged today`}
            </p>
          </div>
        </div>
        {onScanFood && (
          <button
            onClick={onScanFood}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Scan Meal</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <RingGauge
          label="Sodium"
          valueLabel={`${stats.sodiumMg} mg`}
          subLabel={`Limit: ${sodiumLimit} mg`}
          percent={(stats.sodiumMg / sodiumLimit) * 100}
          color={highSodium ? '#ef4444' : stats.sodiumMg > 1100 ? '#f59e0b' : '#10b981'}
        />
        <RingGauge
          label="Calories"
          valueLabel={`${stats.calories} kcal`}
          subLabel={`Goal: ${calorieGoal}`}
          percent={(stats.calories / calorieGoal) * 100}
          color="#f59e0b"
        />
        <RingGauge
          label="Hydration"
          valueLabel={`${stats.hydration} / ${hydrationGoal}`}
          subLabel="Glasses today"
          percent={(stats.hydration / hydrationGoal) * 100}
          color="#06b6d4"
        />
      </div>

      {highSodium && (
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-200 bg-rose-950/40 border border-rose-500/30 rounded-xl p-3">
          <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>
            Today&apos;s sodium intake ({stats.sodiumMg} mg) is above the heart-healthy 1,500 mg daily target. Choose low-sodium herbs &amp; fresh produce for your next meal.
          </span>
        </div>
      )}
      {!highSodium && stats.hydration < 4 && (
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200 bg-cyan-950/30 border border-cyan-500/30 rounded-xl p-3">
          <Droplets className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>Keep a glass of water nearby — steady sipping helps blood pressure and energy.</span>
        </div>
      )}
    </div>
  );
};
