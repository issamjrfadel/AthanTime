/**
 * Internationalization (i18n) translation dictionary and helper
 * Supports English ('en') and Arabic ('ar') with complete RTL support
 */

export const TRANSLATIONS = {
  en: {
    // App
    appName: 'ATHANTIME',
    appSubtitle: 'AthanTime',
    loading: 'Loading...',

    // Nav
    navToday: 'Today',
    navCalendar: 'Monthly Schedule',
    navQibla: 'Qibla Direction',
    navDhikr: 'Dhikr & Duas',
    navSettings: 'Settings',

    // Countdown Hero
    timeUntil: 'Time Until Next Prayer',
    nowInPrayer: 'Current Prayer Time',
    currentPrayer: 'Current Prayer',
    nextPrayer: 'Next Prayer',
    hours: 'hrs',
    minutes: 'mins',
    seconds: 'secs',
    todayIslamicDate: 'Islamic Hijri Date',
    nextPrayerLabel: 'Next Prayer',
    timePassed: 'Elapsed time',

    // Prayer Names
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',

    // Night Timings
    nightTimings: 'Night Timings (Nawafil):',
    islamicMidnight: 'Islamic Midnight:',
    tahajjudTime: 'Last 1/3 Night (Tahajjud):',
    noAdhanSunrise: 'No Adhan for Sunrise',

    // Audio Modes
    fullAdhan: 'Full Adhan',
    takbirOnly: 'Takbir Only',
    beepOnly: 'Soft Beep Alert',
    silent: 'Silent Notification',
    off: 'Alerts Disabled',
    cycleModeTooltip: 'Click to cycle sound mode: Full Adhan -> Takbir -> Beep -> Silent -> Off',
    play: 'Play',
    stop: 'Stop',
    playingNow: 'Adhan Playing',

    // Hadith of the Day
    hadithOfTheDay: 'Hadith of the Day',
    hadithPropheticGuidance: 'Prophetic Guidance',
    hadithNext: 'Next Hadith',
    hadithCopy: 'Copy',
    hadithCopied: 'Copied!',
    hadithViewOnSunnah: 'View on Sunnah.com',
    hadithNarratedBy: 'Narrated by',
    hadithGrade: 'Grade:',

    // Qibla
    qiblaCompass: 'Qibla Direction',
    qiblaGreatCircle: 'Direct Great-Circle line to Holy Kaaba',
    bearing: 'Bearing',
    distance: 'Distance',
    km: 'km',
    mi: 'mi',
    jumuaMubarak: 'Jumua Mubarak',
    ayyamAlBeed: 'Ayyam al-Beed Fast',
    dismiss: 'Dismiss',
    qiblaBearing: 'Qibla Bearing',
    qiblaDistance: 'Distance to Makkah',
    qiblaSatellite: 'Satellite',
    qiblaStreets: 'Streets',
    holyKaaba: 'Holy Kaaba',
    openGoogleQiblaFinder: 'Open Google Qibla Finder',
    facingHolyKaaba: 'Facing the Holy Kaaba',
    fromLocation: 'From',
    qiblaHeading: 'Qibla Line Heading',
    howToFindQibla: 'How to find Qibla:',
    qiblaInstructionText: 'Follow the golden line extending from your position across your street or building towards the Kaaba.',
    recenterOnMe: 'Recenter on Me',
    myStreet: 'My Street',
    fullRoute: 'Full Route',
    kaaba: 'Kaaba',
    mapView: 'Map View (Qibla Line)',
    compassDial: 'Compass Dial',
    legendLocation: 'Your Location',
    legendQiblaLine: 'Golden Qibla Line',
    legendKaaba: 'Holy Kaaba (Makkah)',
    legendPanHint: 'Click & drag to pan • Scroll to zoom in/out',
    approxIpBanner: 'Approximate IP Location • Set Exact Address',

    // Dhikr & Dua
    dhikrTitle: 'Dhikr & Supplications',
    dhikrCount: 'Count',
    dhikrReset: 'Reset',
    dhikrCompleted: 'Target Reached!',
    postAdhanDuaTitle: 'Dua After Adhan',
    playDuaAudio: 'Play Recitation',
    stopDuaAudio: 'Stop Recitation',
    digitalTasbeeh: 'Digital Tasbeeh Counter',
    postAdhanDuaTab: 'Post-Adhan Dua & Virtues',
    selectAdhkar: 'Select Adhkar',
    targetLabel: 'Target:',
    freeTarget: 'Free',
    tapToCount: 'Tap to count',
    ofTarget: 'of',
    totalLifetime: 'Total:',
    supplicationUponAdhan: 'Supplication Upon Hearing the Adhan',
    listenDua: 'Listen to Dua',
    stopRecitation: 'Stop Recitation',
    transliteration: 'Transliteration',
    englishTranslation: 'English Translation',
    virtueOfDua: 'Virtue of this Dua:',

    // Calendar
    exportCsv: 'Export CSV',
    printSchedule: 'Print',
    timetableFor: 'Timetable for',
    dateCol: 'Date',
    hijriCol: 'Hijri',
    todayLegend: 'Today',
    fridayLegend: 'Friday (Jumua)',
    whiteDaysLegend: 'White Days Fast (13, 14, 15 Hijri)',

    // Settings
    settingsTitle: 'Settings & Customization',
    tabLocation: 'Location',
    tabMethod: 'Calculation',
    tabAudio: 'Adhan & Audio',
    tabReminders: 'Reminders',
    tabAdjustments: 'Time Adjustments',
    tabPreferences: 'Preferences',

    // Location Settings
    currentLocation: 'Current Location',
    autoFillAddressTitle: 'Auto-Fill From Street Address',
    autoFillAddressDesc: 'Type your street address, postal code, or landmark to fetch exact GPS coordinates',
    addressPlaceholder: 'e.g. 100 Main St, City, Postal / Zip Code or Landmark...',
    applyAddress: 'Apply',
    clearAddress: 'Clear Address',
    preciseGps: 'Precise GPS',
    locating: 'Locating...',
    approxByIp: 'Approx. by IP',
    detecting: 'Detecting...',
    pasteCoords: 'Paste Exact Coordinates',
    unverifiedIp: '⚠️ Unverified IP',
    verifiedAddress: '✓ Verified Street Address',
    deviceGps: '✓ Device GPS',
    customLoc: '✓ Custom Location',
    recommended: 'Recommended',

    // Calculation Method
    calcMethodTitle: 'Calculation Method',
    madhabTitle: 'Juristic Method (Asr Madhab)',
    highLatTitle: 'High Latitude Rule',

    // Audio Settings
    reciterTitle: 'Select Adhan Reciter',
    fajrReciterTitle: 'Special Fajr Adhan Reciter',
    volumeTitle: 'Adhan Volume',
    testAudio: 'Test Audio',
    autoPlayDuaAfterAdhan: 'Automatically play Post-Adhan Dua after Adhan completes',
    muteOtherAudioTitle: 'Mute Other PC Audio During Adhan',
    muteOtherAudioDesc: 'Temporarily mutes all background applications (browsers, music, videos, games) on your PC while the Adhan is playing, then automatically restores them when it finishes.',

    // Reminders
    preAdhanTitle: 'Pre-Adhan Reminder',
    iqamahTitle: 'Iqamah Reminder',
    disabled: 'Disabled',
    minutesBefore: 'minutes before',
    minutesAfter: 'minutes after',

    // Preferences
    timeFormat: 'Time Format',
    is24Hour: 'Use 24-hour time format (14:30 vs 2:30 PM)',
    systemStartup: 'Start on System Startup',
    systemStartupDesc: 'Automatically launch AthanTime on Windows, macOS, or Linux boot',
    bismillahStartup: 'Play Bismillah on Startup',
    bismillahStartupDesc: 'Plays the recitation of "Bismillah ir-Rahman ir-Rahim" when your computer or the app starts',
    testStartupAudio: 'Test Startup Audio',
    languageSetting: 'Display Language',
    languageSettingDesc: 'Switch app interface between English and Arabic',
    showHadithSetting: 'Show Hadith of the Day',
    showHadithDesc: 'Display daily prophetic guidance from authentic hadith collections on dashboard',
    sunnahApiKeySetting: 'Sunnah.com API Key (Optional)',
    sunnahApiKeyPlaceholder: 'Paste your Sunnah.com API key here if available',

    // General
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    close: 'Close',
    active: 'Active',
    success: 'Success',
    error: 'Error'
  },

  ar: {
    // App
    appName: 'وقت الأذان',
    appSubtitle: 'AthanTime',
    loading: 'جاري التحميل...',

    // Nav
    navToday: 'اليوم',
    navCalendar: 'جدول الصلوات',
    navQibla: 'اتجاه القبلة',
    navDhikr: 'الأذكار والأدعية',
    navSettings: 'الإعدادات',

    // Countdown Hero
    timeUntil: 'الوقت المتبقي حتى صلاة',
    nowInPrayer: 'الآن وقت صلاة',
    currentPrayer: 'الصلاة الحالية',
    nextPrayer: 'الصلاة القادمة',
    hours: 'ساعة',
    minutes: 'دقيقة',
    seconds: 'ثانية',
    todayIslamicDate: 'التاريخ الهجري',
    nextPrayerLabel: 'الصلاة القادمة',
    timePassed: 'مضى على دخول الوقت',

    // Prayer Names
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',

    // Night Timings
    nightTimings: 'مواقيت النوافل وقيام الليل:',
    islamicMidnight: 'منتصف الليل الشرعي:',
    tahajjudTime: 'الثلث الأخير من الليل (التهجد):',
    noAdhanSunrise: 'لا أذان لصلاة الشروق',

    // Audio Modes
    fullAdhan: 'أذان كامل',
    takbirOnly: 'تكبير فقط',
    beepOnly: 'تنبيه خفيف',
    silent: 'إشعار صامت',
    off: 'معطل',
    cycleModeTooltip: 'انقر لتغيير نمط الصوت: أذان كامل -> تكبير -> تنبيه خفيف -> صامت -> معطل',
    play: 'تشغيل',
    stop: 'إيقاف',
    playingNow: 'الأذان يُرفع الآن',

    // Hadith of the Day
    hadithOfTheDay: 'حديث اليوم',
    hadithPropheticGuidance: 'من مشكاة النبوة',
    hadithNext: 'حديث آخر',
    hadithCopy: 'نسخ الحديث',
    hadithCopied: 'تم النسخ!',
    hadithViewOnSunnah: 'عرض في Sunnah.com',
    hadithNarratedBy: 'عن',
    hadithGrade: 'الدرجة:',

    // Qibla
    qiblaCompass: 'اتجاه القبلة الشريفة',
    qiblaGreatCircle: 'خط القبلة المباشر نحو الكعبة المشرفة',
    bearing: 'الاتجاه',
    distance: 'المسافة',
    km: 'كم',
    mi: 'ميل',
    jumuaMubarak: 'جمعة مباركة',
    ayyamAlBeed: 'صيام الأيام البيض',
    dismiss: 'إغلاق',
    qiblaBearing: 'زاوية القبلة',
    qiblaDistance: 'المسافة إلى مكة المكرمة',
    qiblaSatellite: 'قمر صناعي',
    qiblaStreets: 'خريطة الشوارع',
    holyKaaba: 'الكعبة المشرفة',
    openGoogleQiblaFinder: 'فتح محدد القبلة من Google',
    facingHolyKaaba: 'التوجه نحو الكعبة المشرفة',
    fromLocation: 'من',
    qiblaHeading: 'اتجاه خط القبلة',
    howToFindQibla: 'طريقة تحديد القبلة:',
    qiblaInstructionText: 'اتبع الخط الذهبي الممتد من موقعك عبر الشارع والمباني متجهاً مباشرة إلى الكعبة المشرفة.',
    recenterOnMe: 'إعادة التمركز على موقعي',
    myStreet: 'شارعي',
    fullRoute: 'المسار الكامل',
    kaaba: 'الكعبة',
    mapView: 'خريطة القبلة',
    compassDial: 'قرص البوصلة',
    legendLocation: 'موقعك الحالي',
    legendQiblaLine: 'خط القبلة الذهبي',
    legendKaaba: 'الكعبة المشرفة (مكة المكرمة)',
    legendPanHint: 'انقر واسحب للتحريك • استخدم العجلة للتكبير',
    approxIpBanner: 'موقع تقريبي عبر مزود الإنترنت • حدد عنوانك الدقيق',

    // Dhikr & Dua
    dhikrTitle: 'الأذكار والتسبيح',
    dhikrCount: 'العدد',
    dhikrReset: 'إعادة ضبط',
    dhikrCompleted: 'اكتمل العدد!',
    postAdhanDuaTitle: 'دعاء ما بعد الأذان',
    playDuaAudio: 'استماع للدعاء',
    stopDuaAudio: 'إيقاف الصوت',
    digitalTasbeeh: 'المسبحة الإلكترونية',
    postAdhanDuaTab: 'دعاء بعد الأذان وفضائله',
    selectAdhkar: 'اختر الذكر',
    targetLabel: 'الهدف:',
    freeTarget: 'حر',
    tapToCount: 'اضغط للتسبيح',
    ofTarget: 'من',
    totalLifetime: 'المجموع:',
    supplicationUponAdhan: 'الدعاء المأثور عند سماع الأذان',
    listenDua: 'استماع للدعاء',
    stopRecitation: 'إيقاف التلاوة',
    transliteration: 'اللفظ بالحروف اللاتينية',
    englishTranslation: 'الترجمة الإنجليزية',
    virtueOfDua: 'فضل هذا الدعاء:',

    // Calendar
    exportCsv: 'تصدير CSV',
    printSchedule: 'طباعة',
    timetableFor: 'جدول مواقيت الصلاة لمدينة',
    dateCol: 'التاريخ',
    hijriCol: 'الهجري',
    todayLegend: 'اليوم الحالي',
    fridayLegend: 'يوم الجمعة المباركة',
    whiteDaysLegend: 'صيام الأيام البيض (١٣، ١٤، ١٥ هـ)',

    // Settings
    settingsTitle: 'الإعدادات والتخصيص',
    tabLocation: 'الموقع',
    tabMethod: 'طريقة الحساب',
    tabAudio: 'الأذان والصوتيات',
    tabReminders: 'التنبيهات',
    tabAdjustments: 'تعديل الدقائق',
    tabPreferences: 'التفضيلات',

    // Location Settings
    currentLocation: 'الموقع الحالي',
    autoFillAddressTitle: 'تحديد الموقع بالعنوان أو الرمز البريدي',
    autoFillAddressDesc: 'أدخل اسم الشارع، أو الرمز البريدي، أو المعلم لجلب إحداثيات GPS الدقيقة',
    addressPlaceholder: 'مثال: 100 Main St، اسم المدينة، الرمز البريدي...',
    applyAddress: 'تطبيق',
    clearAddress: 'حذف العنوان',
    preciseGps: 'تحديد دقيق (GPS)',
    locating: 'جاري التحديد...',
    approxByIp: 'تقريبي عبر الإنترنت',
    detecting: 'جاري البحث...',
    pasteCoords: 'لصق إحداثيات مباشرة',
    unverifiedIp: '⚠️ موقع تقريبي بالإنترنت',
    verifiedAddress: '✓ عنوان شارع مؤكد',
    deviceGps: '✓ جهاز GPS دقيق',
    customLoc: '✓ موقع مخصص',
    recommended: 'موصى به',

    // Calculation Method
    calcMethodTitle: 'طريقة حساب مواقيت الصلاة',
    madhabTitle: 'المذهب الفقهي (صلاة العصر)',
    highLatTitle: 'قاعدة المناطق ذات خطوط العرض العالية',

    // Audio Settings
    reciterTitle: 'اختيار المؤذن للصلوات',
    fajrReciterTitle: 'مؤذن خاص لصلاة الفجر',
    volumeTitle: 'مستوى الصوت',
    testAudio: 'تجربة الصوت',
    autoPlayDuaAfterAdhan: 'تشغيل دعاء ما بعد الأذان تلقائياً بعد انتهاء الأذان',
    muteOtherAudioTitle: 'كتم أصوات الحاسوب الأخرى أثناء الأذان',
    muteOtherAudioDesc: 'كتم أصوات المتصفحات والموسيقى والبرامج والوسائط الأخرى مؤقتاً أثناء رفع الأذان، واستعادتها تلقائياً فور انتهائه.',

    // Reminders
    preAdhanTitle: 'تنبيه قبل دخول وقت الصلاة',
    iqamahTitle: 'تنبيه وقت الإقامة',
    disabled: 'معطل',
    minutesBefore: 'دقائق قبل الوقت',
    minutesAfter: 'دقائق بعد الأذان',

    // Preferences
    timeFormat: 'تنسيق الوقت',
    is24Hour: 'استخدام نظام 24 ساعة (14:30 بدلاً من 2:30 م)',
    systemStartup: 'تشغيل التطبيق تلقائياً مع بدء تشغيل الجهاز',
    systemStartupDesc: 'تشغيل AthanTime تلقائياً في الخلفية عند إقلاع Windows أو Mac أو Linux',
    bismillahStartup: 'تشغيل البسملة عند بدء التشغيل',
    bismillahStartupDesc: 'تشغيل تلاوة "بسم الله الرحمن الرحيم" بصوت ندي عند تشغيل الجهاز أو التطبيق',
    testStartupAudio: 'استماع للبسملة',
    languageSetting: 'لغة التطبيق',
    languageSettingDesc: 'التبديل بين اللغتين العربية والإنجليزية',
    showHadithSetting: 'عرض حديث اليوم',
    showHadithDesc: 'إظهار درر من السنة النبوية الشريفة على الشاشة الرئيسية',
    sunnahApiKeySetting: 'مفتاح Sunnah.com API (اختياري)',
    sunnahApiKeyPlaceholder: 'أدخل مفتاح Sunnah.com API الخاص بك إن وجد',

    // General
    saveChanges: 'حفظ التغييرات',
    cancel: 'إلغاء',
    close: 'إغلاق',
    active: 'نشط',
    success: 'تم بنجاح',
    error: 'خطأ'
  }
};

/**
 * Translation helper function
 */
export function t(key, lang = 'en') {
  const currentLang = lang === 'ar' ? 'ar' : 'en';
  return TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.en[key] || key;
}
