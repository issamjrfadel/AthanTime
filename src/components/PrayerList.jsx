import React from 'react';
import PrayerCard from './PrayerCard';
import { formatPrayerTime } from '../services/prayerService';
import { MoonStar, Sparkles } from 'lucide-react';

export default function PrayerList({
  prayerInfo,
  settings,
  onUpdateAudioMode,
  audioPlayingState,
  language = 'en'
}) {
  if (!prayerInfo || !prayerInfo.prayers) return null;
  const isArabic = language === 'ar';

  return (
    <div className="space-y-4">
      {/* Grid of 6 primary prayers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 md:gap-4">
        {prayerInfo.prayers.map((prayer) => (
          <PrayerCard
            key={prayer.id}
            prayer={prayer}
            currentPrayerId={prayerInfo.currentPrayer?.id}
            nextPrayerId={prayerInfo.nextPrayer?.id}
            is24Hour={settings.app.is24Hour}
            audioMode={settings.audio?.perPrayer?.[prayer.id] || 'full'}
            onUpdateAudioMode={onUpdateAudioMode}
            audioPlayingState={audioPlayingState}
            language={language}
          />
        ))}
      </div>

      {/* Night Timings Footer (Tahajjud & Midnight) */}
      <div className="rounded-2xl bg-emerald-950/40 border border-emerald-800/30 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/90">
        <div className="flex items-center gap-2">
          <MoonStar className="w-4 h-4 text-amber-300" />
          <span className="font-semibold text-white">
            {isArabic ? 'أوقات النوافل وقيام الليل:' : 'Night Timings (Nawafil):'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-medium">
              {isArabic ? 'منتصف الليل الشرعي:' : 'Islamic Midnight:'}
            </span>
            <span className={`font-bold ${isArabic ? 'font-arabic text-sm' : 'font-mono'} text-white bg-emerald-900/60 px-2 py-0.5 rounded border border-emerald-700/40`}>
              {formatPrayerTime(prayerInfo.midnightTime, settings.app.is24Hour, language)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-amber-300/90 font-medium">
              {isArabic ? 'الثلث الأخير (التهجد):' : 'Last 1/3 Night (Tahajjud):'}
            </span>
            <span className={`font-bold ${isArabic ? 'font-arabic text-sm' : 'font-mono'} text-amber-200 bg-emerald-900/60 px-2 py-0.5 rounded border border-amber-500/30`}>
              {formatPrayerTime(prayerInfo.lastThirdNightTime, settings.app.is24Hour, language)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
