import { AppLanguage } from '../types/health';

export const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
];

export interface TranslationKeys {
  medicalId: string;
  expressTitle: string;
  expressSubtitle: string;
  feelingGreat: string;
  okay: string;
  off: string;
  fullVoiceCheckIn: string;
  hydrationTitle: string;
  wellnessHub: string;
  // Global Happenings
  globalHappenings: string;
  globalHappeningsSubtitle: string;
  useMyLocation: string;
  discoverLiveLocal: string;
  mapView: string;
  gridView: string;
  addOuting: string;
  savedOutings: string;
  allWorldwide: string;
  // Weather
  weatherTitle: string;
  readAdvisory: string;
  bestWalkingWindow: string;
  airQuality: string;
  humidity: string;
  uvIndex: string;
  // Settings & Emergency
  detectGps: string;
  localPushReminders: string;
  enableReminders: string;
  remindersEnabled: string;
  printCard: string;
  scannableQrCard: string;
  // Navigation
  navEvents: string;
  navRecipes: string;
  navActivities: string;
  navReminders: string;
  navAlerts: string;
}

const TRANSLATIONS: Record<AppLanguage, TranslationKeys> = {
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
    globalHappenings: 'Global & Local Happenings',
    globalHappeningsSubtitle: 'Geolocated Outings, Low-Salt Dining & Gardens',
    useMyLocation: 'Use My Location',
    discoverLiveLocal: 'Discover Live Local',
    mapView: 'Map',
    gridView: 'Grid',
    addOuting: 'Add Outing',
    savedOutings: 'Saved Outings',
    allWorldwide: 'All Worldwide',
    weatherTitle: 'Weather & Air Quality Advisory',
    readAdvisory: 'Read Advisory',
    bestWalkingWindow: 'Best Outdoor Walking Window',
    airQuality: 'Air Quality',
    humidity: 'Humidity',
    uvIndex: 'UV Index',
    detectGps: 'Detect GPS',
    localPushReminders: 'Local Push Reminders',
    enableReminders: 'Enable Reminders',
    remindersEnabled: 'Enabled ✓',
    printCard: 'Print Card',
    scannableQrCard: 'Scannable Responder QR Card',
    navEvents: 'Global Happenings',
    navRecipes: 'Healthy Meals & Recipes',
    navActivities: 'Physical Activities',
    navReminders: 'Reminders & Tasks',
    navAlerts: 'Smart Health Alerts',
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
    globalHappenings: 'Eventos Locales y Globales',
    globalHappeningsSubtitle: 'Salidas, Restaurantes Bajos en Sal y Jardines',
    useMyLocation: 'Usar mi ubicación',
    discoverLiveLocal: 'Descubrir cerca',
    mapView: 'Mapa',
    gridView: 'Lista',
    addOuting: 'Añadir Salida',
    savedOutings: 'Guardados',
    allWorldwide: 'Todo el mundo',
    weatherTitle: 'Clima y Calidad del Aire',
    readAdvisory: 'Leer Aviso',
    bestWalkingWindow: 'Mejor Horario para Caminar',
    airQuality: 'Calidad del Aire',
    humidity: 'Humedad',
    uvIndex: 'Índice UV',
    detectGps: 'Detectar GPS',
    localPushReminders: 'Recordatorios Locales',
    enableReminders: 'Activar Recordatorios',
    remindersEnabled: 'Activado ✓',
    printCard: 'Imprimir Tarjeta',
    scannableQrCard: 'Código QR de Emergencia',
    navEvents: 'Eventos Globales',
    navRecipes: 'Comidas Saludables',
    navActivities: 'Actividad Física',
    navReminders: 'Recordatorios',
    navAlerts: 'Alertas de Salud',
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
    globalHappenings: 'Globale & Lokale Tipps',
    globalHappeningsSubtitle: 'Ausflüge, salzarme Küche & barrierefreie Gärten',
    useMyLocation: 'Meinen Standort nutzen',
    discoverLiveLocal: 'Vor Ort entdecken',
    mapView: 'Karte',
    gridView: 'Liste',
    addOuting: 'Ausflug hinzufügen',
    savedOutings: 'Gespeichert',
    allWorldwide: 'Weltweit',
    weatherTitle: 'Wetter & Luftqualität',
    readAdvisory: 'Vorlesen',
    bestWalkingWindow: 'Beste Zeit für einen Spaziergang',
    airQuality: 'Luftqualität',
    humidity: 'Luftfeuchtigkeit',
    uvIndex: 'UV-Index',
    detectGps: 'GPS erkennen',
    localPushReminders: 'Lokale Erinnerungen',
    enableReminders: 'Erinnerungen aktivieren',
    remindersEnabled: 'Aktiviert ✓',
    printCard: 'Karte drucken',
    scannableQrCard: 'Scannbarer Notfall-QR-Code',
    navEvents: 'Globale Tipps',
    navRecipes: 'Gesunde Rezepte',
    navActivities: 'Aktivitäten',
    navReminders: 'Erinnerungen',
    navAlerts: 'Gesundheitswarnungen',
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
    globalHappenings: '全球与本地活动',
    globalHappeningsSubtitle: '定位推荐出游、低盐餐饮与无障碍公园',
    useMyLocation: '使用我的位置',
    discoverLiveLocal: '探索本地推荐',
    mapView: '地图',
    gridView: '列表',
    addOuting: '添加活动',
    savedOutings: '已收藏',
    allWorldwide: '全球范围',
    weatherTitle: '天气与空气质量提示',
    readAdvisory: '语音播报',
    bestWalkingWindow: '最佳户外散步时段',
    airQuality: '空气质量',
    humidity: '湿度',
    uvIndex: '紫外线指数',
    detectGps: '检测定位',
    localPushReminders: '本地提醒通知',
    enableReminders: '开启提醒',
    remindersEnabled: '已开启 ✓',
    printCard: '打印医疗卡',
    scannableQrCard: '可扫描急救二维码',
    navEvents: '全球活动',
    navRecipes: '健康食谱',
    navActivities: '日常活动',
    navReminders: '待办提醒',
    navAlerts: '健康预警',
  },
};

export function t(lang: AppLanguage | undefined, key: keyof TranslationKeys): string {
  return TRANSLATIONS[lang || 'en']?.[key] || TRANSLATIONS.en[key];
}
