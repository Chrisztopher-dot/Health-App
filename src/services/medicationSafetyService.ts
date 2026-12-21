import { CheckInRecord, FoodIngredientItem, MedicationItem, UserProfile } from '../types/health';

export interface RefillInfo {
  hasTracking: boolean;
  daysLeft: number | null;
  isRefillSoon: boolean;
  isOut: boolean;
  label: string;
}

export interface FoodDrugInteraction {
  medication: string;
  trigger: string;
  severity: 'caution' | 'high';
  title: string;
  advice: string;
}

export interface TriggerCorrelation {
  factor: string;
  finding: string;
  severity: 'info' | 'caution';
  sampleSize: number;
}

export interface DoctorVisitSummary {
  generatedAt: string;
  dateRangeLabel: string;
  totalDays: number;
  bp: {
    readingsCount: number;
    avgSystolic: number | null;
    avgDiastolic: number | null;
    minSystolic: number | null;
    maxSystolic: number | null;
    category: string;
  };
  medications: {
    adherencePercent: number;
    missedDays: number;
    missedClusters: string[];
    refillsNeeded: string[];
  };
  wellness: {
    avgEnergy: number;
    avgSleep: number;
    avgHydration: number | null;
    recurringSymptoms: { name: string; count: number }[];
  };
  questionsForDoctor: string[];
}

export interface CaregiverWeeklyDigest {
  generatedAt: string;
  dateRangeLabel: string;
  hasCriticalAlert: boolean;
  alertHeadline: string | null;
  adherencePercent: number;
  avgBpLabel: string;
  avgHydrationLabel: string;
  topSymptoms: string[];
  plainText: string;
}

const INTERACTION_RULES: {
  medKeywords: string[];
  foodKeywords: string[];
  severity: 'caution' | 'high';
  title: string;
  advice: string;
}[] = [
  {
    medKeywords: ['atorvastatin', 'simvastatin', 'lovastatin', 'statin', 'lipitor'],
    foodKeywords: ['grapefruit', 'pomelo', 'seville orange'],
    severity: 'high',
    title: 'Grapefruit + Statin Interaction',
    advice: 'Grapefruit can increase statin levels in the bloodstream and raise muscle-side-effect risk. Discuss alternatives with your doctor or pharmacist.',
  },
  {
    medKeywords: ['warfarin', 'coumadin', 'blood thinner'],
    foodKeywords: ['kale', 'spinach', 'collard', 'swiss chard', 'broccoli', 'brussels sprout', 'parsley'],
    severity: 'caution',
    title: 'Vitamin K Greens + Blood Thinner',
    advice: 'High vitamin K foods can affect warfarin consistency. Keep daily leafy green intake steady rather than having sudden large portions.',
  },
  {
    medKeywords: ['lisinopril', 'enalapril', 'ramipril', 'losartan', 'valsartan', 'spironolactone'],
    foodKeywords: ['banana', 'avocado', 'sweet potato', 'potassium', 'salt substitute', 'coconut water'],
    severity: 'caution',
    title: 'Potassium-Rich Food + BP Medication',
    advice: 'ACE inhibitors/ARBs can raise blood potassium. Moderate large servings of very high-potassium foods or potassium salt substitutes unless cleared by your doctor.',
  },
  {
    medKeywords: ['amlodipine', 'nifedipine', 'diltiazem', 'verapamil'],
    foodKeywords: ['grapefruit', 'pomelo'],
    severity: 'high',
    title: 'Grapefruit + Calcium Channel Blocker',
    advice: 'Grapefruit may amplify blood-pressure-lowering effects and cause dizziness or headaches.',
  },
  {
    medKeywords: ['metformin'],
    foodKeywords: ['beer', 'wine', 'liquor', 'cocktail', 'alcohol'],
    severity: 'caution',
    title: 'Alcohol + Metformin',
    advice: 'Alcohol with metformin can increase low-blood-sugar risk and stomach upset. Enjoy sparingly with food and water.',
  },
  {
    medKeywords: ['lisinopril', 'losartan', 'amlodipine', 'metoprolol'],
    foodKeywords: ['black licorice', 'licorice', 'soy sauce', 'ramen', 'cured meat', 'bacon', 'salami'],
    severity: 'caution',
    title: 'High Sodium / Licorice + BP Medication',
    advice: 'High-sodium foods and real black licorice can counteract blood pressure medications.',
  },
];

export class MedicationSafetyService {
  public static getRefillInfo(med: MedicationItem): RefillInfo {
    if (med.pillsRemaining === undefined || med.pillsRemaining === null) {
      return {
        hasTracking: false,
        daysLeft: null,
        isRefillSoon: false,
        isOut: false,
        label: 'Track pills',
      };
    }

    const perDay = med.pillsPerDay && med.pillsPerDay > 0 ? med.pillsPerDay : 1;
    const alertThreshold = med.refillAlertDays ?? 7;
    const daysLeft = Math.max(0, Math.floor(med.pillsRemaining / perDay));
    const isOut = med.pillsRemaining <= 0;
    const isRefillSoon = !isOut && daysLeft <= alertThreshold;

    return {
      hasTracking: true,
      daysLeft,
      isRefillSoon,
      isOut,
      label: isOut
        ? 'Out of pills — refill now'
        : isRefillSoon
        ? `Refill soon (${daysLeft}d left)`
        : `${daysLeft} days left`,
    };
  }

  public static checkFoodDrugInteractions(
    dishName: string,
    ingredients: FoodIngredientItem[],
    medications: MedicationItem[],
    potassiumMg?: number
  ): FoodDrugInteraction[] {
    const activeMeds = (medications || []).filter((m) => m.active !== false);
    if (activeMeds.length === 0) return [];

    const foodCorpus = [
      dishName,
      ...ingredients.map((i) => i.name),
      potassiumMg && potassiumMg >= 750 ? 'high potassium' : '',
    ]
      .join(' ')
      .toLowerCase();

    const hits: FoodDrugInteraction[] = [];
    const seen = new Set<string>();

    for (const med of activeMeds) {
      const medNameLower = med.name.toLowerCase();
      for (const rule of INTERACTION_RULES) {
        const medMatch = rule.medKeywords.some((k) => medNameLower.includes(k));
        if (!medMatch) continue;
        const foodMatch = rule.foodKeywords.find((k) => foodCorpus.includes(k));
        if (!foodMatch) continue;

        const key = `${med.name}:${rule.title}`;
        if (seen.has(key)) continue;
        seen.add(key);

        hits.push({
          medication: med.name,
          trigger: foodMatch,
          severity: rule.severity,
          title: rule.title,
          advice: rule.advice,
        });
      }
    }

    return hits;
  }

  public static buildHydrationCorrelations(history: CheckInRecord[]): TriggerCorrelation[] {
    const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
    const correlations: TriggerCorrelation[] = [];

    const lowHydrationDays = sorted.filter(
      (r) => typeof r.hydrationGlasses === 'number' && r.hydrationGlasses > 0 && r.hydrationGlasses < 5
    );
    const highHydrationDays = sorted.filter(
      (r) => typeof r.hydrationGlasses === 'number' && r.hydrationGlasses >= 6
    );

    if (lowHydrationDays.length >= 2) {
      const avgLowEnergy =
        lowHydrationDays.reduce((s, r) => s + r.energyLevel, 0) / lowHydrationDays.length;
      const dizzyCount = lowHydrationDays.filter((r) =>
        r.symptoms.some((sym) => /dizz|lighthead|fatigue|tired|headache/i.test(sym))
      ).length;
      const avgHighEnergy =
        highHydrationDays.length > 0
          ? highHydrationDays.reduce((s, r) => s + r.energyLevel, 0) / highHydrationDays.length
          : null;

      const deltaNote =
        avgHighEnergy !== null
          ? ` vs. ${avgHighEnergy.toFixed(1)}/10 on well-hydrated days (6+ glasses)`
          : '';

      correlations.push({
        factor: 'Hydration',
        finding: `On days with fewer than 5 glasses of water, energy averaged ${avgLowEnergy.toFixed(1)}/10${deltaNote}${dizzyCount > 0 ? ` and ${dizzyCount} day(s) had dizziness/fatigue` : ''}.`,
        severity: dizzyCount > 0 ? 'caution' : 'info',
        sampleSize: lowHydrationDays.length,
      });
    }

    const poorSleepNextDay: CheckInRecord[] = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i].sleepQuality <= 5) {
        poorSleepNextDay.push(sorted[i + 1]);
      }
    }
    if (poorSleepNextDay.length >= 2) {
      const nextEnergy =
        poorSleepNextDay.reduce((s, r) => s + r.energyLevel, 0) / poorSleepNextDay.length;
      correlations.push({
        factor: 'Sleep → Next-Day Energy',
        finding: `After nights with sleep quality ≤ 5/10, next-day energy averaged ${nextEnergy.toFixed(1)}/10 across ${poorSleepNextDay.length} day(s).`,
        severity: nextEnergy < 6 ? 'caution' : 'info',
        sampleSize: poorSleepNextDay.length,
      });
    }

    return correlations;
  }

  public static buildDoctorVisitSummary(
    history: CheckInRecord[],
    profile: UserProfile
  ): DoctorVisitSummary {
    const recent = [...history]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30);

    const bpRows = recent.filter(
      (r) => r.bloodPressure?.measured && r.bloodPressure.systolic && r.bloodPressure.diastolic
    );
    const avgSystolic =
      bpRows.length > 0
        ? Math.round(bpRows.reduce((s, r) => s + (r.bloodPressure.systolic || 0), 0) / bpRows.length)
        : null;
    const avgDiastolic =
      bpRows.length > 0
        ? Math.round(bpRows.reduce((s, r) => s + (r.bloodPressure.diastolic || 0), 0) / bpRows.length)
        : null;
    const minSystolic =
      bpRows.length > 0 ? Math.min(...bpRows.map((r) => r.bloodPressure.systolic || 0)) : null;
    const maxSystolic =
      bpRows.length > 0 ? Math.max(...bpRows.map((r) => r.bloodPressure.systolic || 0)) : null;

    let category = 'No readings recorded';
    if (avgSystolic !== null && avgDiastolic !== null) {
      if (avgSystolic >= 140 || avgDiastolic >= 90) category = 'Stage 2 Elevated (AHA)';
      else if (avgSystolic >= 130 || avgDiastolic >= 80) category = 'Stage 1 Elevated (AHA)';
      else if (avgSystolic >= 120 && avgDiastolic < 80) category = 'Elevated (AHA)';
      else category = 'Normal / Within Target';
    }

    const missedRows = recent.filter((r) => r.medicationStatus === 'missed');
    const adherencePercent =
      recent.length > 0
        ? Math.round((recent.filter((r) => r.medicationStatus === 'taken').length / recent.length) * 100)
        : 100;

    // Detect clusters (consecutive missed days)
    const missedClusters: string[] = [];
    let streak: string[] = [];
    for (const r of recent) {
      if (r.medicationStatus === 'missed') {
        streak.push(r.date);
      } else {
        if (streak.length >= 2) {
          missedClusters.push(`${streak[0]} to ${streak[streak.length - 1]} (${streak.length} days)`);
        }
        streak = [];
      }
    }
    if (streak.length >= 2) {
      missedClusters.push(`${streak[0]} to ${streak[streak.length - 1]} (${streak.length} days)`);
    }

    const refillsNeeded = (profile.medications || [])
      .filter((m) => m.active !== false)
      .filter((m) => {
        const info = this.getRefillInfo(m);
        return info.isOut || info.isRefillSoon;
      })
      .map((m) => `${m.name} (${this.getRefillInfo(m).label})`);

    const symptomCounts = new Map<string, number>();
    for (const r of recent) {
      for (const sym of r.symptoms || []) {
        symptomCounts.set(sym, (symptomCounts.get(sym) || 0) + 1);
      }
    }
    const recurringSymptoms = Array.from(symptomCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const avgEnergy =
      recent.length > 0
        ? Number((recent.reduce((s, r) => s + r.energyLevel, 0) / recent.length).toFixed(1))
        : 0;
    const avgSleep =
      recent.length > 0
        ? Number((recent.reduce((s, r) => s + r.sleepQuality, 0) / recent.length).toFixed(1))
        : 0;

    const hydrationRows = recent.filter((r) => typeof r.hydrationGlasses === 'number');
    const avgHydration =
      hydrationRows.length > 0
        ? Number(
            (hydrationRows.reduce((s, r) => s + (r.hydrationGlasses || 0), 0) / hydrationRows.length).toFixed(1)
          )
        : null;

    const questions: string[] = [];
    if (avgSystolic !== null && avgSystolic >= profile.targetSystolicMax) {
      questions.push(
        `My 30-day average blood pressure is ${avgSystolic}/${avgDiastolic} mmHg (above my target max of ${profile.targetSystolicMax}/${profile.targetDiastolicMax}). Should we adjust my dose or timing?`
      );
    }
    if (missedClusters.length > 0 || adherencePercent < 85) {
      questions.push(
        `My medication adherence was ${adherencePercent}% over the last 30 days. Are there simpler dosing schedules or fewer side effects we could consider?`
      );
    }
    if (recurringSymptoms.length > 0) {
      questions.push(
        `I recorded "${recurringSymptoms[0].name}" ${recurringSymptoms[0].count} time(s) recently. Could this be related to my medications, hydration, or blood pressure?`
      );
    }
    if (refillsNeeded.length > 0) {
      questions.push(`Can we renew prescriptions for: ${refillsNeeded.join(', ')}?`);
    }
    if (questions.length < 3) {
      questions.push('Are there any routine lab tests (metabolic panel, potassium, A1C, lipids) due at my next visit?');
    }

    const firstDate = recent[0]?.date || new Date().toISOString().split('T')[0];
    const lastDate = recent[recent.length - 1]?.date || firstDate;

    return {
      generatedAt: new Date().toLocaleString(),
      dateRangeLabel: `${firstDate} to ${lastDate}`,
      totalDays: recent.length,
      bp: {
        readingsCount: bpRows.length,
        avgSystolic,
        avgDiastolic,
        minSystolic,
        maxSystolic,
        category,
      },
      medications: {
        adherencePercent,
        missedDays: missedRows.length,
        missedClusters,
        refillsNeeded,
      },
      wellness: {
        avgEnergy,
        avgSleep,
        avgHydration,
        recurringSymptoms,
      },
      questionsForDoctor: questions,
    };
  }

  public static buildCaregiverWeeklyDigest(
    history: CheckInRecord[],
    profile: UserProfile
  ): CaregiverWeeklyDigest {
    const week = [...history].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
    const firstDate = week[0]?.date || new Date().toISOString().split('T')[0];
    const lastDate = week[week.length - 1]?.date || firstDate;

    const adherencePercent =
      week.length > 0
        ? Math.round((week.filter((r) => r.medicationStatus === 'taken').length / week.length) * 100)
        : 100;
    const missedCount = week.filter((r) => r.medicationStatus === 'missed').length;

    const bpRows = week.filter(
      (r) => r.bloodPressure?.measured && r.bloodPressure.systolic && r.bloodPressure.diastolic
    );
    const avgSys =
      bpRows.length > 0
        ? Math.round(bpRows.reduce((s, r) => s + (r.bloodPressure.systolic || 0), 0) / bpRows.length)
        : null;
    const avgDia =
      bpRows.length > 0
        ? Math.round(bpRows.reduce((s, r) => s + (r.bloodPressure.diastolic || 0), 0) / bpRows.length)
        : null;
    const spikeDay = bpRows.find((r) => (r.bloodPressure.systolic || 0) >= 145 || (r.bloodPressure.diastolic || 0) >= 92);

    const hydRows = week.filter((r) => typeof r.hydrationGlasses === 'number');
    const avgHydrationLabel =
      hydRows.length > 0
        ? `${(hydRows.reduce((s, r) => s + (r.hydrationGlasses || 0), 0) / hydRows.length).toFixed(1)} glasses/day`
        : 'Not logged';

    const symMap = new Map<string, number>();
    week.forEach((r) => (r.symptoms || []).forEach((s) => symMap.set(s, (symMap.get(s) || 0) + 1)));
    const topSymptoms = Array.from(symMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => `${name} (${count}x)`);

    const alerts: string[] = [];
    if (missedCount >= 2) alerts.push(`${missedCount} missed medication days this week`);
    if (spikeDay) alerts.push(`Elevated BP spike (${spikeDay.bloodPressure.systolic}/${spikeDay.bloodPressure.diastolic} on ${spikeDay.date})`);

    const avgBpLabel = avgSys !== null && avgDia !== null ? `${avgSys}/${avgDia} mmHg` : 'No readings';
    const hasCriticalAlert = alerts.length > 0;
    const alertHeadline = hasCriticalAlert ? alerts.join(' • ') : null;

    const lines = [
      `Weekly Wellness Digest — ${profile.name}`,
      `Period: ${firstDate} to ${lastDate} (${week.length} check-in days)`,
      '',
      hasCriticalAlert ? `Heads-Up Alert: ${alertHeadline}` : 'Status: Steady week with no critical alerts.',
      `• Medication Adherence: ${adherencePercent}% (${missedCount} missed day(s))`,
      `• Average Blood Pressure: ${avgBpLabel} (Target max: ${profile.targetSystolicMax}/${profile.targetDiastolicMax})`,
      `• Hydration Average: ${avgHydrationLabel}`,
      `• Notable Symptoms: ${topSymptoms.length > 0 ? topSymptoms.join(', ') : 'None reported'}`,
      '',
      'Shared optionally by MyHealthSafe for peace of mind — not a medical diagnosis.',
    ];

    return {
      generatedAt: new Date().toLocaleString(),
      dateRangeLabel: `${firstDate} to ${lastDate}`,
      hasCriticalAlert,
      alertHeadline,
      adherencePercent,
      avgBpLabel,
      avgHydrationLabel,
      topSymptoms,
      plainText: lines.join('\n'),
    };
  }
}
