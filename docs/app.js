/* AthanTime Website — OS detection, Live GitHub Releases, Accessible Tabs & i18n */

const REPO = 'issamjrfadel/AthanTime';
const RELEASES_PAGE = `https://github.com/${REPO}/releases/latest`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO}/releases/latest`;

const TRANSLATIONS = {
  en: {
    skipToContent: 'Skip to main content',
    brandName: 'AthanTime',
    brandSub: 'وقت الأذان',
    navFeatures: 'Features',
    navDownload: 'Download',
    navChangelog: 'Changelog',
    navFaq: 'FAQ',
    headerDownload: 'Download Free',
    heroBadge: 'Free & Open-Source Desktop App · Windows, macOS & Linux',
    heroTitle: 'Accurate prayer times & authentic Adhan, crafted for your desktop.',
    heroSubtitle: 'AthanTime calculates offline astronomical prayer schedules with 11 global methods, plays HD Adhan recitations while automatically muting background PC audio, guides your Qibla on an interactive map, and stays up to date silently in the background.',
    heroDownloadDefault: 'Download for Windows',
    heroAllPlatforms: 'All Platforms',
    heroMetaSpecs: 'Windows 10/11 · macOS · Linux · 100% Offline',
    highlightOffline: '100% Offline Prayer Math',
    highlightMute: 'Auto-Mutes PC Audio During Adhan',
    highlightBilingual: 'Full English & Arabic (RTL)',
    previewTitle: 'ATHANTIME',
    previewLocation: 'Makkah, Saudi Arabia',
    pvTabToday: 'Today',
    pvTabQibla: 'Qibla Map',
    pvTabDhikr: 'Dhikr & Dua',
    mockNextLabel: 'Next Prayer',
    mockMaghrib: 'Maghrib',
    mockScheduled: 'Scheduled for 5:46 PM • Currently in Asr',
    mockHrs: 'HRS',
    mockMins: 'MINS',
    mockSecs: 'SECS',
    pFajr: 'Fajr',
    pSunrise: 'Sunrise',
    pDhuhr: 'Dhuhr',
    pAsr: 'Asr',
    pMaghrib: 'Maghrib',
    pIsha: 'Isha',
    mockHadithEn: '"Actions are judged by intentions, and every person will have only that which he intended." — Sahih al-Bukhari #1',
    mockQiblaBadge: 'Geodesic Qibla Line',
    mockQiblaTitle: 'Facing the Holy Kaaba',
    mockQiblaDist: '10,492 km to Makkah',
    mockQiblaFoot: 'Satellite & street maps with street-address auto-fill, native GPS, and DMS coordinate support.',
    mockDhikrMeaning: 'Glory be to Allah and praise Him',
    mockTasbihOf: 'of 33',
    mockDhikrFoot: 'Includes Digital Tasbih counter, Post-Adhan Dua recitation (Sahih al-Bukhari 614), and Bismillah startup audio.',
    featuresKicker: 'Everything You Need',
    featuresTitle: 'Designed for accuracy, serenity, and daily worship',
    featuresSubtitle: 'Built natively for desktop computers so prayer times remain accurate in the background without draining memory or requiring an internet connection.',
    f1Title: '11 Calculation Methods & Offline Precision',
    f1Desc: 'Powered by astronomical algorithms (MWL, ISNA, Umm al-Qura, Egyptian, Karachi, Dubai, Kuwait, Qatar, MUIS, Diyanet, Moonsighting) with Shafi\'i/Hanafi Asr, High-Latitude rules, and per-prayer minute offsets.',
    f2Title: 'HD Adhan Reciters & Custom Audio',
    f2Desc: 'Includes offline Makkah, Madinah, Sheikh Ahmed Al-Imadi, Nasser Al-Qatami, Majed Al-Hamathani, Mokhtar Hadj Slimane, dedicated Fajr Adhan by Mishary Alafasy, Post-Adhan Dua, or your own MP3/WAV file.',
    f3Title: 'Smart Background Audio Muting',
    f3Desc: 'On Windows, AthanTime automatically silences browsers, music players, games, videos, and Wallpaper Engine while the Adhan or Dua plays, then smoothly restores them once recitation finishes.',
    f4Title: 'Interactive Qibla Map & Compass',
    f4Desc: 'View the exact geodesic golden line from your building straight to the Holy Kaaba on satellite or street maps, with street-address geocoding, GPS detection, and decimal/DMS coordinates.',
    f5Title: 'Monthly Timetable & Hijri Calendar',
    f5Desc: 'Browse full monthly prayer schedules with Umm al-Qura Hijri dates, Jumua and White Days (13–15) highlights, Tahajjud & Islamic Midnight timings, CSV export, and print-ready formatting.',
    f6Title: 'Hadith of the Day, Tasbih & Dua',
    f6Desc: 'Reflect daily on curated authentic Hadiths from Sahih al-Bukhari, Sahih Muslim, and at-Tirmidhi, track Dhikr with the Digital Tasbih dial, and listen to the recited Post-Adhan Dua.',
    f7Title: 'Crisp Arabic & English + Font Sizes',
    f7Desc: 'Switch seamlessly between English and full RTL Arabic powered by bundled offline IBM Plex Sans Arabic typography, Amiri calligraphy for sacred texts, and 4 adjustable app-wide font sizes.',
    f8Title: 'System Tray, Alerts & Silent Updates',
    f8Desc: 'Minimizes cleanly to the system tray with low RAM usage, optional Start on Boot, pre-Adhan and Iqamah reminders, and silent background differential updates with built-in changelogs.',
    downloadKicker: 'Cross-Platform Desktop Releases',
    downloadTitle: 'Download AthanTime',
    downloadSubtitle: 'Choose your operating system below. All downloads are pulled directly from the latest verified release.',
    yourOs: 'Your OS',
    recommended: 'Recommended',
    portableBadge: 'No Install Required',
    winSetupTitle: 'Windows Installer (Setup .exe)',
    winSetupDesc: 'Includes Start Menu & Desktop shortcuts, automatic startup on boot, Windows audio muting during Adhan, and silent automatic updates.',
    dlWinSetupBtn: 'Setup (.exe)',
    winPortableTitle: 'Windows Portable (.exe)',
    winPortableDesc: 'Single standalone executable you can run from any folder or USB drive without modifying system registry entries.',
    dlWinPortableBtn: 'Portable (.exe)',
    winReqs: 'Requires Windows 10 or Windows 11 (64-bit). Automatic background audio muting included natively.',
    macArmBadge: 'Apple Silicon',
    macDmgLabel: '.dmg (arm64)',
    macArmTitle: 'macOS — Apple Silicon (M1 / M2 / M3 / M4)',
    macArmDesc: 'Native disk images (.dmg) for Apple Silicon (M1–M4) and Intel Macs with menu bar icon and auto-start login item support.',
    dlMacArmBtn: 'Apple Silicon (.dmg)',
    macIntelBadge: 'Intel Mac',
    macIntelDmgLabel: '.dmg (x64)',
    macIntelTitle: 'macOS — Intel Processors',
    macIntelDesc: 'Native x64 disk image for Intel-based MacBook, iMac, and Mac mini computers.',
    dlMacIntelBtn: 'Intel Mac (.dmg)',
    macReqs: 'Requires macOS 12 Monterey or newer. First launch: drag AthanTime into Applications, then right-click → Open if macOS Gatekeeper asks to confirm.',
    linuxAppImageTitle: 'Universal AppImage',
    linuxAppImageDesc: 'Runs across Ubuntu, Debian, Fedora, Arch, Mint & Pop!_OS with system tray support and automatic AppImage updates.',
    dlLinuxAppImageBtn: 'Universal (.AppImage)',
    linuxDebTitle: 'Debian / Ubuntu Package',
    linuxDebDesc: 'Native package for Ubuntu, Debian, Linux Mint, and Pop!_OS. Install via Software Center or sudo apt install.',
    dlLinuxDebBtn: '.deb',
    archiveBadge: 'Archive',
    linuxTarTitle: 'Compressed Tarball',
    linuxTarDesc: 'Portable Linux archive ready to extract anywhere on 64-bit x86_64 systems.',
    dlLinuxTarBtn: '.tar.gz',
    linuxReqs: '64-bit Linux (x86_64). For AppImage: run chmod +x AthanTime-*.AppImage before launching.',
    liveStatusLoading: 'Checking latest release version…',
    viewAllReleases: 'View all releases & checksums →',
    changelogKicker: 'Release History',
    changelogTitle: "What's New in AthanTime",
    changelogSubtitle: 'Every release is delivered automatically to installed apps with transparent release notes.',
    faqKicker: 'Questions & Answers',
    faqTitle: 'Frequently Asked Questions',
    faq1Q: 'Does AthanTime work without an internet connection?',
    faq1A: 'Yes. All astronomical prayer calculations, Hijri dates, HD Adhan recitations, Post-Adhan Dua, Digital Tasbih, curated Hadiths, and bundled Arabic fonts work 100% offline. Internet is only used when checking for updates, searching a new street address, or loading satellite tiles on the Qibla map.',
    faq2Q: 'How do automatic updates work?',
    faq2A: 'AthanTime checks for updates automatically in the background and downloads only the changed files (differential updates). When ready, a subtle banner lets you read the changelog and click "Restart & Update" — it patches silently in a few seconds with no setup wizard and preserves all your settings.',
    faq3Q: 'How does automatic PC audio muting work during the Adhan?',
    faq3A: 'On Windows, when the Adhan or Post-Adhan Dua begins, AthanTime\'s lightweight helper temporarily mutes active audio sessions from other apps (browsers, music players, games, and Wallpaper Engine) and restores them immediately when recitation finishes or is stopped. You can toggle this anytime in Settings → Adhan & Audio.',
    faq4Q: 'Why does Windows SmartScreen or macOS Gatekeeper show a warning on first install?',
    faq4A: 'AthanTime is a free, open-source community project built without a paid commercial code-signing certificate. On Windows, click "More info" → "Run anyway" in SmartScreen. On macOS, right-click AthanTime in Applications and choose "Open". All installers are built automatically in public CI directly from the source code.',
    faq5Q: 'Is my location and prayer data kept private?',
    faq5A: 'Completely private. Your coordinates, address, Dhikr counts, and preferences are stored strictly locally on your computer. AthanTime has zero ads, zero analytics trackers, and zero user accounts.',
    footerTagline: 'Free & open-source Islamic prayer times desktop application (MIT License).',
    footerSource: 'Source Code'
  },
  ar: {
    skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    brandName: 'وقت الأذان',
    brandSub: 'AthanTime',
    navFeatures: 'المميزات',
    navDownload: 'التحميل',
    navChangelog: 'التحديثات',
    navFaq: 'الأسئلة الشائعة',
    headerDownload: 'تحميل مجاني',
    heroBadge: 'تطبيق سطح مكتب مجاني ومفتوح المصدر · ويندوز، ماك ولينكس',
    heroTitle: 'مواقيت الصلاة والأذان الأصيل، بتصميم عصري لحاسوبك.',
    heroSubtitle: 'يحسب AthanTime مواقيت الصلاة فلكياً دون إنترنت بـ ١١ طريقة حساب عالمية، ويرفع الأذان بجودة عالية مع كتم أصوات الحاسوب الأخرى تلقائياً، ويحدد اتجاه القبلة على خريطة تفاعلية، ويتحدّث تلقائياً بصمت في الخلفية.',
    heroDownloadDefault: 'تحميل لنظام ويندوز',
    heroAllPlatforms: 'جميع الأنظمة',
    heroMetaSpecs: 'ويندوز ١٠/١١ · ماك · لينكس · يعمل دون إنترنت',
    highlightOffline: 'حساب فلكي ١٠٠٪ دون إنترنت',
    highlightMute: 'كتم أصوات الحاسوب أثناء الأذان',
    highlightBilingual: 'واجهة عربية وإنجليزية متكاملة',
    previewTitle: 'وقت الأذان',
    previewLocation: 'مكة المكرمة، السعودية',
    pvTabToday: 'اليوم',
    pvTabQibla: 'خريطة القبلة',
    pvTabDhikr: 'الأذكار والدعاء',
    mockNextLabel: 'الصلاة القادمة',
    mockMaghrib: 'المغرب',
    mockScheduled: 'موعد الأذان ٥:٤٦ م • الوقت الحالي: العصر',
    mockHrs: 'ساعة',
    mockMins: 'دقيقة',
    mockSecs: 'ثانية',
    pFajr: 'الفجر',
    pSunrise: 'الشروق',
    pDhuhr: 'الظهر',
    pAsr: 'العصر',
    pMaghrib: 'المغرب',
    pIsha: 'العشاء',
    mockHadithEn: 'رواه عمر بن الخطاب رضي الله عنه — صحيح البخاري رقم ١',
    mockQiblaBadge: 'خط القبلة المباشر',
    mockQiblaTitle: 'التوجه نحو الكعبة المشرفة',
    mockQiblaDist: '١٠٬٤٩٢ كم إلى مكة المكرمة',
    mockQiblaFoot: 'خرائط أقمار صناعية وشوارع مع تحديد العنوان التفصيلي، GPS الدقيق، ولصق الإحداثيات.',
    mockDhikrMeaning: 'تنزيه الله وحمده والثناء عليه',
    mockTasbihOf: 'من ٣٣',
    mockDhikrFoot: 'يتضمن المسبحة الإلكترونية، دعاء ما بعد الأذان صوتياً (صحيح البخاري ٦١٤)، وتلاوة البسملة عند التشغيل.',
    featuresKicker: 'كل ما تحتاجه يومياً',
    featuresTitle: 'مُصمَّم للدقة والسكينة والعبادة اليومية',
    featuresSubtitle: 'تطبيق أصلي لحاسوبك يعمل بهدوء في الخلفية بدقة عالية واستهلاك خفيف للذاكرة دون الحاجة للاتصال بالإنترنت.',
    f1Title: '١١ طريقة حساب فلكية دون إنترنت',
    f1Desc: 'يعتمد على أدق الحسابات الفلكية (رابطة العالم الإسلامي، أم القرى، الهيئة المصرية، ISNA، كراتشي، دبي، الكويت، قطر، سنغافورة، ديانت، لجنة رؤية الهلال) مع المذهب الشافعي والحنفي وتعديل الدقائق لكل صلاة.',
    f2Title: 'مؤذنون بجودة عالية وأذان مخصص',
    f2Desc: 'يتضمن أذان مكة والمدينة والشيخ أحمد العمادي وناصر القطامي وماجد الهمذاني ومختار حاج سليمان وأذان الفجر بصوت مشاري العفاسي ودعاء ما بعد الأذان، مع دعم اختيار ملفك الصوتي الخاص.',
    f3Title: 'كتم ذكي لأصوات الحاسوب أثناء الأذان',
    f3Desc: 'على نظام ويندوز، يقوم التطبيق تلقائياً بكتم صوت المتصفحات والموسيقى والألعاب والفيديو وWallpaper Engine أثناء رفع الأذان والدعاء، ثم يعيد الصوت فور انتهائه.',
    f4Title: 'خريطة تفاعلية وبوصلة للقبلة',
    f4Desc: 'اعرض الخط الذهبي المباشر من مبناك نحو الكعبة المشرفة على خرائط الأقمار الصناعية أو الشوارع، مع البحث بالعنوان التفصيلي وتحديد الموقع عبر GPS.',
    f5Title: 'الجدول الشهري والتقويم الهجري',
    f5Desc: 'استعرض مواقيت الشهر بالكامل مع تقويم أم القرى الهجري، وتمييز يوم الجمعة والأيام البيض (١٣–١٥)، وأوقات التهجد ومنتصف الليل الشرعي، مع التصدير بصيغة CSV والطباعة.',
    f6Title: 'حديث اليوم والمسبحة ودعاء الأذان',
    f6Desc: 'حديث نبوي شريف يومياً من الصحيحين والترمذي، ومسبحة إلكترونية بعدّاد تفاعلي، ودعاء ما بعد الأذان المأثور مع تلاوة صوتية.',
    f7Title: 'خط عربي واضح والتحكم بحجم الخط',
    f7Desc: 'واجهة عربية وإنجليزية كاملة بخط IBM Plex Sans Arabic الواضح (يعمل دون إنترنت) والخط النسخي للأحاديث والأدعية، مع ٤ أحجام للخط لراحة القراءة.',
    f8Title: 'العمل في الخلفية وتحديثات تلقائية صامتة',
    f8Desc: 'يعمل بهدوء في شريط المهام مع التشغيل التلقائي عند إقلاع الجهاز، وتنبيهات قبل الأذان وللإقامة، وتحديثات تلقائية سريعة وصامتة في الخلفية.',
    downloadKicker: 'إصدارات لجميع أنظمة سطح المكتب',
    downloadTitle: 'تحميل تطبيق AthanTime',
    downloadSubtitle: 'اختر نظام التشغيل الخاص بك أدناه. جميع الروابط تجلب أحدث إصدار رسمي مباشرة.',
    yourOs: 'نظامك الحالي',
    recommended: 'موصى به',
    portableBadge: 'دون تثبيت',
    winSetupTitle: 'مثبّت ويندوز (Setup .exe)',
    winSetupDesc: 'يتضمن اختصارات سطح المكتب وقائمة ابدأ، والتشغيل مع إقلاع الجهاز، وكتم الأصوات أثناء الأذان، والتحديثات التلقائية الصامتة.',
    dlWinSetupBtn: 'مثبّت ويندوز (.exe)',
    winPortableTitle: 'النسخة المحمولة لويندوز (.exe)',
    winPortableDesc: 'ملف تنفيذي واحد مستقل يعمل مباشرة من أي مجلد أو ذاكرة USB دون تثبيت.',
    dlWinPortableBtn: 'نسخة محمولة (.exe)',
    winReqs: 'يتطلب ويندوز ١٠ أو ويندوز ١١ (٦٤ بت). ميزة كتم أصوات الخلفية مدمجة تلقائياً.',
    macArmBadge: 'معالجات Apple Silicon',
    macDmgLabel: '.dmg (arm64)',
    macArmTitle: 'ماك — Apple Silicon (M1 / M2 / M3 / M4)',
    macArmDesc: 'حزم أصلية (.dmg) لأجهزة ماك الحديثة Apple Silicon وIntel مع أيقونة شريط القائمة والتشغيل التلقائي.',
    dlMacArmBtn: 'Apple Silicon (.dmg)',
    macIntelBadge: 'معالجات Intel',
    macIntelDmgLabel: '.dmg (x64)',
    macIntelTitle: 'ماك — معالجات Intel',
    macIntelDesc: 'حزمة أصلية لأجهزة MacBook وiMac وMac mini بمعالجات Intel.',
    dlMacIntelBtn: 'Intel Mac (.dmg)',
    macReqs: 'يتطلب macOS 12 أو أحدث. عند التشغيل الأول: اسحب التطبيق إلى Applications ثم انقر بزر الفأرة الأيمن ← فتح (Open) عند مطالبة Gatekeeper.',
    linuxAppImageTitle: 'حزمة AppImage الشاملة',
    linuxAppImageDesc: 'تعمل على Ubuntu وDebian وFedora وArch وMint مع أيقونة النظام والتحديثات التلقائية.',
    dlLinuxAppImageBtn: 'AppImage الشاملة',
    linuxDebTitle: 'حزمة Debian / Ubuntu (.deb)',
    linuxDebDesc: 'حزمة أصلية لتوزيعات Ubuntu وDebian وLinux Mint وPop!_OS عبر متجر البرامج أو sudo apt install.',
    dlLinuxDebBtn: '.deb',
    archiveBadge: 'أرشيف مضغوط',
    linuxTarTitle: 'أرشيف Tarball (.tar.gz)',
    linuxTarDesc: 'نسخة محمولة لأنظمة لينكس ٦٤ بت جاهزة لفك الضغط والتشغيل.',
    dlLinuxTarBtn: '.tar.gz',
    linuxReqs: 'لأنظمة لينكس ٦٤ بت (x86_64). لحزمة AppImage: نفّذ الأمر chmod +x AthanTime-*.AppImage قبل التشغيل.',
    liveStatusLoading: 'جارٍ التحقق من أحدث إصدار…',
    viewAllReleases: 'عرض جميع الإصدارات ←',
    changelogKicker: 'سجل الإصدارات',
    changelogTitle: 'ما الجديد في AthanTime',
    changelogSubtitle: 'تصل التحديثات الجديدة تلقائياً لجميع المستخدمين مع سجل تغييرات واضح.',
    faqKicker: 'الأسئلة الشائعة',
    faqTitle: 'إجابات سريعة حول التطبيق',
    faq1Q: 'هل يعمل التطبيق دون اتصال بالإنترنت؟',
    faq1A: 'نعم، جميع حسابات المواقيت الفلكية والتقويم الهجري والأذان والدعاء والمسبحة والأحاديث والخطوط العربية تعمل ١٠٠٪ دون إنترنت. يُستخدم الإنترنت فقط للتحقق من التحديثات أو البحث عن عنوان جديد أو عرض خريطة الأقمار الصناعية للقبلة.',
    faq2Q: 'كيف تعمل ميزة التحديث التلقائي؟',
    faq2A: 'يتحقق AthanTime تلقائياً من التحديثات في الخلفية ويكتفي بتنزيل الملفات المتغيرة فقط. وعند الجاهزية يظهر شريط يتيح لك قراءة التغييرات والنقر على «إعادة التشغيل والتحديث» للتحديث بصمت خلال ثوانٍ مع الحفاظ على كافة إعداداتك.',
    faq3Q: 'كيف يعمل كتم أصوات الحاسوب أثناء الأذان؟',
    faq3A: 'على ويندوز، عند بدء الأذان أو دعاء ما بعد الأذان يقوم التطبيق بكتم صوت البرامج والمتصفحات والموسيقى والألعاب وWallpaper Engine مؤقتاً ثم يعيدها تلقائياً فور انتهاء الأذان. يمكنك التحكم بهذه الميزة من الإعدادات ← الأذان والصوت.',
    faq4Q: 'لماذا قد يظهر تحذير SmartScreen في ويندوز أو Gatekeeper في ماك عند التثبيت الأول؟',
    faq4A: 'تطبيق AthanTime مجاني ومفتوح المصدر ولا يستخدم شهادة توقيع تجارية مدفوعة. في ويندوز انقر «معلومات إضافية» ثم «التشغيل على أي حال». وفي ماك انقر بزر الفأرة الأيمن على التطبيق واختر «فتح». جميع الحزم تُبنى آلياً مباشرة من الكود المصدري.',
    faq5Q: 'هل بيانات موقعي وإعداداتي خاصة؟',
    faq5A: 'بالكامل. تُحفظ إحداثياتك وعنوانك وأذكارك وإعداداتك محلياً على جهازك فقط. التطبيق خالٍ تماماً من الإعلانات أو التتبع أو الحسابات.',
    footerTagline: 'تطبيق مجاني ومفتوح المصدر لمواقيت الصلاة والأذان (رخصة MIT).',
    footerSource: 'الكود المصدري'
  }
};

const CHANGELOG = [
  {
    version: '1.2.1',
    date: '2026-12-15',
    title: 'macOS & Linux Releases + Official Website',
    titleAr: 'إصدارات ماك ولينكس والموقع الرسمي للتطبيق',
    changes: [
      'Added automated macOS (Apple Silicon & Intel .dmg/.zip) and Linux (.AppImage, .deb, .tar.gz) builds alongside Windows',
      'Launched the bilingual AthanTime landing website with live cross-platform downloads',
      'Improved atomic draft-to-release publishing so updates only appear once all platform installers are ready'
    ],
    changesAr: [
      'إضافة حزم التحميل التلقائية لنظامي macOS (Apple Silicon وIntel) وLinux (.AppImage و.deb و.tar.gz) إلى جانب ويندوز',
      'إطلاق الموقع الرسمي لتطبيق AthanTime باللغتين العربية والإنجليزية مع روابط تحميل مباشرة لجميع الأنظمة',
      'تحسين آلية نشر التحديثات لضمان عدم ظهور الإصدار إلا بعد جاهزية كافة ملفات التثبيت'
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-15',
    title: 'Arabic Font Clarity, Translation Review & Font Size Setting',
    titleAr: 'تحسين الخط العربي والترجمة وإضافة إعداد حجم الخط',
    changes: [
      'Upgraded Arabic UI typography to bundled offline IBM Plex Sans Arabic (with Amiri preserved for large Hadith, Dua, and Dhikr calligraphy)',
      'Added an app-wide Font Size setting (Small, Normal, Large, Extra Large) with live preview in Settings → Preferences',
      'Reviewed and refined Arabic translations across all screens, notifications, calendar, Hadith narrators, Qibla compass, and Settings'
    ],
    changesAr: [
      'اعتماد خط IBM Plex Sans Arabic الواضح لواجهة التطبيق العربية (يعمل دون إنترنت) مع الخط النسخي للنصوص الكبيرة',
      'إضافة إعداد حجم الخط (صغير، متوسط، كبير، كبير جداً) مع معاينة فورية في الإعدادات ← التفضيلات',
      'مراجعة وتحسين الترجمة العربية في جميع الشاشات والإشعارات والجدول الشهري وأسماء رواة الحديث وبوصلة القبلة'
    ]
  },
  {
    version: '1.1.4',
    date: '2026-12-13',
    title: 'Silent In-Place Differential Updates',
    titleAr: 'التحديثات التلقائية الصامتة في الخلفية',
    changes: [
      'Updates now apply silently in place with differential delta downloads and zero setup wizard popups',
      'Streamlined in-app Updates & Changelog interface'
    ],
    changesAr: [
      'تطبيق التحديثات بصمت وسرعة في الخلفية مع تنزيل التغييرات فقط ودون نافذة تثبيت متكررة',
      'تبسيط وتحسين واجهة التحديثات وسجل التغييرات داخل التطبيق'
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-13',
    title: 'AthanTime Rebrand, Auto-Updates & Changelogs',
    titleAr: 'انطلاقة AthanTime والتحديثات التلقائية وسجل التغييرات',
    changes: [
      'Launched AthanTime desktop branding with unified app, taskbar, and high-DPI tray icons',
      'Added automatic background updates, titlebar version indicator, and in-app changelog viewer'
    ],
    changesAr: [
      'إطلاق هوية AthanTime الجديدة مع توحيد أيقونة التطبيق وشريط المهام وأيقونة النظام عالية الدقة',
      'إضافة التحديث التلقائي في الخلفية وعرض رقم الإصدار وسجل التغييرات داخل التطبيق'
    ]
  },
  {
    version: '1.0.2',
    date: '2026-11-05',
    title: 'Memory Optimization & Windows Audio Muter',
    titleAr: 'تحسين الذاكرة وموثوقية كتم الصوت على ويندوز',
    changes: [
      'Reduced idle tray RAM footprint with automatic working-set trimming',
      'Hardened Windows background audio muting (including Wallpaper Engine) for scheduled prayers and manual previews'
    ],
    changesAr: [
      'تقليل استهلاك الذاكرة العشوائية بشكل ملحوظ عند التصغير في شريط المهام',
      'تحسين كتم صوت البرامج الأخرى على ويندوز (بما فيها Wallpaper Engine) أثناء الأذان والمعاينة'
    ]
  }
];

let currentLang = 'en';
let releaseData = null;
let detectedOs = detectOS();

function detectOS() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (platform.includes('mac') || ua.includes('mac os')) return 'macos';
  if (platform.includes('linux') || ua.includes('linux')) return 'linux';
  return 'windows';
}

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${Math.round(mb)} MB`;
}

function renderChangelog() {
  const container = document.getElementById('changelog-list');
  if (!container) return;
  const isAr = currentLang === 'ar';

  const entries = [...CHANGELOG];

  // If live GitHub Release is newer than bundled changelog, prepend it dynamically
  if (releaseData?.version && !entries.some((e) => e.version === releaseData.version)) {
    const liveBullets = (releaseData.body || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^[-*•]\s+/.test(l))
      .map((l) => l.replace(/^[-*•]\s+/, '').trim());

    entries.unshift({
      version: releaseData.version,
      date: (releaseData.publishedAt || '').slice(0, 10),
      title: releaseData.name || `AthanTime v${releaseData.version}`,
      titleAr: releaseData.name || `الإصدار v${releaseData.version}`,
      changes: liveBullets.length > 0 ? liveBullets : [`Latest release v${releaseData.version}`],
      changesAr: liveBullets.length > 0 ? liveBullets : [`أحدث إصدار v${releaseData.version}`]
    });
  }

  container.innerHTML = '';
  entries.forEach((entry, idx) => {
    const article = document.createElement('article');
    article.className = `changelog-entry${idx === 0 ? ' is-latest' : ''}`;

    const head = document.createElement('div');
    head.className = 'changelog-head';

    const titleRow = document.createElement('div');
    titleRow.className = 'changelog-title-row';

    const ver = document.createElement('span');
    ver.className = 'changelog-ver';
    ver.textContent = `v${entry.version}`;

    const h3 = document.createElement('h3');
    h3.textContent = isAr && entry.titleAr ? entry.titleAr : entry.title;

    titleRow.append(ver, h3);

    if (idx === 0) {
      const latestBadge = document.createElement('span');
      latestBadge.className = 'dl-badge dl-badge-gold';
      latestBadge.textContent = isAr ? 'أحدث إصدار' : 'Latest';
      titleRow.appendChild(latestBadge);
    }

    const date = document.createElement('span');
    date.className = 'changelog-date';
    date.textContent = entry.date;

    head.append(titleRow, date);

    const ul = document.createElement('ul');
    const items = isAr && entry.changesAr ? entry.changesAr : entry.changes;
    items.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      ul.appendChild(li);
    });

    article.append(head, ul);
    container.appendChild(article);
  });
}

function updateHeroButton() {
  const heroBtn = document.getElementById('hero-primary-download');
  const heroLabel = document.getElementById('hero-download-label');
  const isAr = currentLang === 'ar';
  const ver = releaseData?.version || '1.2.0';

  const map = {
    windows: {
      url: releaseData?.assets?.winSetup?.url || '#download',
      size: releaseData?.assets?.winSetup?.size,
      en: `Download for Windows (v${ver})`,
      ar: `تحميل لنظام ويندوز (v${ver})`
    },
    macos: {
      url: releaseData?.assets?.macArm?.url || releaseData?.assets?.macIntel?.url || '#download',
      size: releaseData?.assets?.macArm?.size || releaseData?.assets?.macIntel?.size,
      en: `Download for macOS (v${ver})`,
      ar: `تحميل لنظام ماك (v${ver})`
    },
    linux: {
      url: releaseData?.assets?.linuxAppImage?.url || releaseData?.assets?.linuxDeb?.url || '#download',
      size: releaseData?.assets?.linuxAppImage?.size || releaseData?.assets?.linuxDeb?.size,
      en: `Download for Linux (v${ver})`,
      ar: `تحميل لنظام لينكس (v${ver})`
    }
  };

  const chosen = map[detectedOs] || map.windows;
  if (heroBtn) heroBtn.href = chosen.url;
  if (heroLabel) {
    const baseText = isAr ? chosen.ar : chosen.en;
    heroLabel.textContent = chosen.size ? `${baseText} · ${formatSize(chosen.size)}` : baseText;
  }
}

function updateLiveStatusText() {
  const statusEl = document.getElementById('live-release-status');
  const isAr = currentLang === 'ar';
  if (!statusEl) return;

  if (releaseData?.version) {
    const dateStr = releaseData.publishedAt ? releaseData.publishedAt.slice(0, 10) : '';
    statusEl.textContent = isAr
      ? `أحدث إصدار متاح: v${releaseData.version}${dateStr ? ` (${dateStr})` : ''}`
      : `Latest verified release: v${releaseData.version}${dateStr ? ` (released ${dateStr})` : ''}`;
  } else {
    statusEl.textContent = isAr
      ? 'الإصدار الحالي: v1.2.0 — متاح لجميع أنظمة سطح المكتب'
      : 'Current release: v1.2.0 — Available for Windows, macOS & Linux';
  }
}

function applyLanguage(lang) {
  currentLang = lang === 'ar' ? 'ar' : 'en';
  const isAr = currentLang === 'ar';
  document.documentElement.lang = currentLang;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';

  const dict = TRANSLATIONS[currentLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  const toggleLabel = document.getElementById('lang-toggle-label');
  if (toggleLabel) toggleLabel.textContent = isAr ? 'English' : 'العربية';

  const heroVerText = document.getElementById('hero-version-text');
  const ver = releaseData?.version || '1.2.0';
  if (heroVerText) {
    heroVerText.textContent = isAr ? `الإصدار ${ver}` : `Version ${ver}`;
  }

  updateHeroButton();
  updateLiveStatusText();
  renderChangelog();
}

function setupTabs(tablistSelector, tabAttr, panelAttr) {
  const tablist = document.querySelector(tablistSelector);
  if (!tablist) return () => {};
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

  function selectTab(targetTab, moveFocus = false) {
    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;

      const key = tab.getAttribute(tabAttr);
      const panel = document.querySelector(`[${panelAttr}="${key}"]`) || document.getElementById(`panel-${key}`);
      if (panel) {
        if (selected) {
          panel.removeAttribute('hidden');
          panel.setAttribute('tabindex', '0');
        } else {
          panel.setAttribute('hidden', 'until-found');
          panel.removeAttribute('tabindex');
        }
      }
    });
    if (moveFocus) targetTab.focus();
  }

  tabs.forEach((tab, idx) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const isRtl = document.documentElement.dir === 'rtl';
      const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === nextKey) {
        e.preventDefault();
        selectTab(tabs[(idx + 1) % tabs.length], true);
      } else if (e.key === prevKey) {
        e.preventDefault();
        selectTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        selectTab(tabs[0], true);
      } else if (e.key === 'End') {
        e.preventDefault();
        selectTab(tabs[tabs.length - 1], true);
      }
    });

    // Sync selection when find-in-page opens a hidden="until-found" panel
    const key = tab.getAttribute(tabAttr);
    const panel = document.querySelector(`[${panelAttr}="${key}"]`) || document.getElementById(`panel-${key}`);
    if (panel) {
      panel.addEventListener('beforematch', () => selectTab(tab));
    }
  });

  return (key) => {
    const match = tabs.find((t) => t.getAttribute(tabAttr) === key);
    if (match) selectTab(match);
  };
}

function classifyAssets(assets = []) {
  const pick = (pred) => {
    const found = assets.find(pred);
    return found ? { name: found.name, url: found.browser_download_url, size: found.size } : null;
  };

  return {
    winSetup: pick((a) => /setup.*\.exe$/i.test(a.name)),
    winPortable: pick((a) => /\.exe$/i.test(a.name) && !/setup/i.test(a.name) && !/uninstaller/i.test(a.name)),
    macArm: pick((a) => /arm64.*\.dmg$/i.test(a.name)) || pick((a) => /universal.*\.dmg$/i.test(a.name)),
    macIntel: pick((a) => /\.dmg$/i.test(a.name) && !/arm64/i.test(a.name)),
    linuxAppImage: pick((a) => /\.AppImage$/i.test(a.name)),
    linuxDeb: pick((a) => /\.deb$/i.test(a.name)),
    linuxTar: pick((a) => /\.tar\.gz$/i.test(a.name))
  };
}

function applyReleaseLinks(data) {
  const ver = data.version;
  document.querySelectorAll('[data-release-ver]').forEach((el) => {
    el.textContent = `v${ver}`;
  });

  const headerVer = document.getElementById('header-version');
  const previewVer = document.getElementById('preview-version');
  const heroVerText = document.getElementById('hero-version-text');
  if (headerVer) headerVer.textContent = `v${ver}`;
  if (previewVer) previewVer.textContent = `v${ver}`;
  if (heroVerText) {
    heroVerText.textContent = currentLang === 'ar' ? `الإصدار ${ver}` : `Version ${ver}`;
  }

  const bindLink = (linkId, sizeId, asset, fallbackUrl) => {
    const link = document.getElementById(linkId);
    const sizeEl = document.getElementById(sizeId);
    if (link) {
      link.href = asset?.url || fallbackUrl;
    }
    if (sizeEl && asset?.size) {
      sizeEl.textContent = formatSize(asset.size);
    }
  };

  const fallback = data.htmlUrl || RELEASES_PAGE;
  bindLink('dl-win-setup', 'win-setup-size', data.assets.winSetup, fallback);
  bindLink('dl-win-portable', 'win-portable-size', data.assets.winPortable, fallback);
  bindLink('dl-mac-arm', 'mac-arm-size', data.assets.macArm, fallback);
  bindLink('dl-mac-intel', 'mac-intel-size', data.assets.macIntel, fallback);
  bindLink('dl-linux-appimage', 'linux-appimage-size', data.assets.linuxAppImage, fallback);
  bindLink('dl-linux-deb', 'linux-deb-size', data.assets.linuxDeb, fallback);
  bindLink('dl-linux-tar', 'linux-tar-size', data.assets.linuxTar, fallback);

  updateHeroButton();
  updateLiveStatusText();
  renderChangelog();
}

async function fetchLatestRelease() {
  try {
    const res = await fetch(LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const version = String(json.tag_name || json.name || '1.2.0').replace(/^v/i, '');
    releaseData = {
      version,
      name: json.name,
      body: json.body || '',
      publishedAt: json.published_at || '',
      htmlUrl: json.html_url || RELEASES_PAGE,
      assets: classifyAssets(json.assets || [])
    };
    applyReleaseLinks(releaseData);
  } catch {
    updateLiveStatusText();
  }
}

// Gentle ticking seconds inside the hero desktop preview
function startPreviewClock() {
  let totalSecs = 1 * 3600 + 24 * 60 + 38;
  const hEl = document.getElementById('mock-hrs');
  const mEl = document.getElementById('mock-mins');
  const sEl = document.getElementById('mock-secs');
  if (!hEl || !mEl || !sEl) return;

  setInterval(() => {
    if (document.hidden) return;
    totalSecs = totalSecs > 0 ? totalSecs - 1 : 2 * 3600;
    const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const s = String(totalSecs % 60).padStart(2, '0');
    hEl.textContent = h;
    mEl.textContent = m;
    sEl.textContent = s;
  }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
  // Set up accessible tabs for the Hero interactive preview
  setupTabs('.app-preview-tabs', 'data-preview', 'data-preview-panel');

  // Highlight visitor's detected OS card & show "Your OS" badge (all 3 platforms remain visible)
  const detectedCard = document.querySelector(`[data-os-card="${detectedOs}"]`);
  if (detectedCard) detectedCard.classList.add('is-detected-os');
  const badge = document.querySelector(`[data-detected-for="${detectedOs}"]`);
  if (badge) badge.hidden = false;

  // Language toggle
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  }

  // Respect saved preference or browser Arabic locale
  const prefersArabic = (navigator.language || '').toLowerCase().startsWith('ar');
  applyLanguage(prefersArabic ? 'ar' : 'en');
  startPreviewClock();
  fetchLatestRelease();
});
