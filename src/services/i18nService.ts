import { AppLanguage } from '../types/health';

export const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
];

const TRANSLATIONS: Record<
  AppLanguage,
  {
    medicalId: string;
    expressTitle: string;
    expressSubtitle: string;
    feelingGreat: string;
    okay: string;
    off: string;
    fullVoiceCheckIn: string;
    hydrationTitle: string;
    wellnessHub: string;
  }
> = {
  en: {
    medicalId: 'Medical ID',
    expressTitle: 'Express Morning Check-In',
    expressSubtitle: 'Tap once to log a normal day—or share details if you feel off.',
    feelingGreat: 'Feeling Great',
    okay: 'Okay',
    off: 'Off',
    fullVoiceCheckIn: 'Full Voice Check-In',
    hydrationTitle: 'Daily Hydration',
    wellnessHub: 'Wellness Hub',
  },
  es: {
    medicalId: 'ID Médico',
    expressTitle: 'Chequeo Rápido de la Mañana',
    expressSubtitle: 'Toca una vez para un día normal o cuéntanos si te sientes mal.',
    feelingGreat: 'Muy Bien',
    okay: 'Regular',
    off: 'No tan bien',
    fullVoiceCheckIn: 'Chequeo por Voz',
    hydrationTitle: 'Hidratación Diaria',
    wellnessHub: 'Bienestar',
  },
  de: {
    medicalId: 'Notfall-ID',
    expressTitle: 'Schneller Morgen-Check-In',
    expressSubtitle: 'Einmal tippen für einen normalen Tag – oder Details angeben.',
    feelingGreat: 'Sehr gut',
    okay: 'Okay',
    off: 'Unwohl',
    fullVoiceCheckIn: 'Sprach-Check-In',
    hydrationTitle: 'Tägliche Flüssigkeit',
    wellnessHub: 'Wohlbefinden',
  },
  zh: {
    medicalId: '急救医疗卡',
    expressTitle: '快速晨间签到',
    expressSubtitle: '轻点一次记录正常一天，或在不舒服时补充详情。',
    feelingGreat: '感觉很好',
    okay: '还可以',
    off: '不太舒服',
    fullVoiceCheckIn: '语音签到',
    hydrationTitle: '每日饮水',
    wellnessHub: '健康中心',
  },
};

export function t(lang: AppLanguage | undefined, key: keyof (typeof TRANSLATIONS)['en']): string {
  return TRANSLATIONS[lang || 'en']?.[key] || TRANSLATIONS.en[key];
}
