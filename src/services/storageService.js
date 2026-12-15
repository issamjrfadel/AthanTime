const SETTINGS_KEY = 'athantime_settings';
const LEGACY_SETTINGS_KEY = 'noor_athan_settings';
const DHIKR_KEY = 'athantime_dhikr';
const LEGACY_DHIKR_KEY = 'noor_athan_dhikr';

export const DEFAULT_SETTINGS = {
  location: {
    name: 'New York',
    country: 'United States',
    lat: 40.7128,
    lng: -74.006,
    timezone: 'America/New_York',
    isAuto: true,
    source: 'default',
    address: ''
  },
  method: 'NorthAmerica',
  madhab: 'Shafi',
  highLatRule: 'MiddleOfTheNight',
  adjustments: {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0
  },
  audio: {
    reciter: 'makkah',
    fajrReciter: 'mishary_fajr',
    volume: 0.85,
    customSoundPath: null,
    perPrayer: {
      fajr: 'full', // 'full' | 'takbir' | 'beep' | 'silent' | 'off'
      dhuhr: 'full',
      asr: 'full',
      maghrib: 'full',
      isha: 'full'
    },
    autoPlayDua: true,
    muteOtherAudio: true
  },
  reminders: {
    preAdhanMinutes: 10, // 0 = disabled
    iqamahMinutes: 15    // 0 = disabled
  },
  app: {
    is24Hour: false,
    minimizeToTray: true,
    startOnBoot: false,
    playStartupAudio: true, // Play "Bismillah ir-Rahman ir-Rahim" on machine / app startup
    theme: 'dark', // 'dark' | 'emerald' | 'light'
    hijriOffset: 0,
    language: 'en', // 'en' | 'ar'
    fontSize: 'normal', // 'small' | 'normal' | 'large' | 'xlarge'
    showHadith: true,
    sunnahApiKey: '',
    autoUpdate: true
  }
};

// fajrOnly: recording includes "As-salatu khayrun minan-nawm" and must only be used for Fajr.
export const RECITERS = [
  { id: 'makkah', name: 'Makkah Al-Mukarramah', nameAr: 'أذان مكة المكرمة', audioSrc: 'audio/makkah.mp3', desc: 'Masjid al-Haram Adhan', descAr: 'أذان المسجد الحرام الشريف' },
  { id: 'madinah', name: 'Madinah Al-Munawwarah', nameAr: 'أذان المدينة المنورة', audioSrc: 'audio/madinah.mp3', desc: 'Masjid an-Nabawi Adhan', descAr: 'أذان المسجد النبوي الشريف' },
  { id: 'ahmed_imadi', name: 'Sheikh Ahmed Al-Imadi', nameAr: 'الشيخ أحمد العمادي', audioSrc: 'audio/ahmed_imadi.mp3', desc: 'Serene resonant recitation', descAr: 'أذان خاشع بصوت رخيم وندي' },
  { id: 'nasser_qatami', name: 'Sheikh Nasser Al-Qatami', nameAr: 'الشيخ ناصر القطامي', audioSrc: 'audio/nasser_qatami.mp3', desc: 'Clear melodic tone', descAr: 'أذان شجي بنبرة عذبة' },
  { id: 'majed_hamathani', name: 'Sheikh Majed Al-Hamathani', nameAr: 'الشيخ ماجد الهمذاني', audioSrc: 'audio/majed_hamathani.mp3', desc: 'Standard adhan', descAr: 'أذان وقور وواضح' },
  { id: 'mokhtar_slimane', name: 'Sheikh Mokhtar Hadj Slimane', nameAr: 'الشيخ مختار حاج سليمان', audioSrc: 'audio/mokhtar_slimane.mp3', desc: 'Standard adhan', descAr: 'أذان جزائري بنبرة مغاربية' },
  { id: 'mishary_fajr', name: 'Mishary Rashid Alafasy (Fajr only)', nameAr: 'مشاري راشد العفاسي (الفجر)', audioSrc: 'audio/mishary_fajr.mp3', desc: 'Fajr adhan with As-Salatu Khayrun Minan-Nawm', descAr: 'أذان الفجر (الصلاة خير من النوم)', fajrOnly: true },
  { id: 'custom', name: 'Custom Audio File...', nameAr: 'ملف صوتي مخصص...', audioSrc: null, desc: 'Select your own MP3/WAV/OGG', descAr: 'اختيار ملف صوتي خاص من جهازك' }
];

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const sanitizedMethod = parsed.method === 'Tehran' ? 'MuslimWorldLeague' : (parsed.method || DEFAULT_SETTINGS.method);
    const sanitizedLocationMethod = parsed.location?.method === 'Tehran' ? 'MuslimWorldLeague' : parsed.location?.method;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      method: sanitizedMethod,
      location: { 
        ...DEFAULT_SETTINGS.location, 
        ...(parsed.location || {}),
        ...(sanitizedLocationMethod ? { method: sanitizedLocationMethod } : {})
      },
      adjustments: { ...DEFAULT_SETTINGS.adjustments, ...(parsed.adjustments || {}) },
      audio: {
        ...DEFAULT_SETTINGS.audio,
        ...(parsed.audio || {}),
        muteOtherAudio: parsed.audio?.muteOtherAudio !== undefined ? Boolean(parsed.audio.muteOtherAudio) : true,
        perPrayer: { ...DEFAULT_SETTINGS.audio.perPrayer, ...(parsed.audio?.perPrayer || {}) }
      },
      reminders: { ...DEFAULT_SETTINGS.reminders, ...(parsed.reminders || {}) },
      app: { ...DEFAULT_SETTINGS.app, ...(parsed.app || {}) }
    };
  } catch (e) {
    console.error('Failed to load settings from storage', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadDhikrState() {
  try {
    const raw = localStorage.getItem(DHIKR_KEY) || localStorage.getItem(LEGACY_DHIKR_KEY);
    if (!raw) {
      return {
        count: 0,
        target: 33,
        activePhraseIndex: 0,
        totalLifetimeCount: 0
      };
    }
    return JSON.parse(raw);
  } catch {
    return {
      count: 0,
      target: 33,
      activePhraseIndex: 0,
      totalLifetimeCount: 0
    };
  }
}

export function saveDhikrState(state) {
  try {
    localStorage.setItem(DHIKR_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save dhikr state', e);
  }
}
