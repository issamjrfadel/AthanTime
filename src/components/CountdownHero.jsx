import React, { useState, useEffect } from 'react';
import { Play, Volume2, Sparkles, Clock } from 'lucide-react';
import { formatDuration, formatPrayerTime, toArabicDigits } from '../services/prayerService';
import { audioService } from '../services/audioService';
import { t } from '../services/i18n';

export default function CountdownHero({ prayerInfo, settings, hijriInfo, language = 'en' }) {
  if (!prayerInfo || !prayerInfo.nextPrayer) return null;

  const isArabic = language === 'ar';
  const { nextPrayer, currentPrayer, timeRemainingMs, progressPercent } = prayerInfo;
  const timeFormatted = formatPrayerTime(nextPrayer.time, settings.app.is24Hour, language);

  // Local second-by-second countdown that pauses when window is minimized to tray
  const [localRemainingMs, setLocalRemainingMs] = useState(timeRemainingMs);

  useEffect(() => {
    setLocalRemainingMs(timeRemainingMs);
  }, [timeRemainingMs]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return; // Do not churn state when hidden in system tray
      if (nextPrayer?.time) {
        setLocalRemainingMs(Math.max(0, nextPrayer.time.getTime() - Date.now()));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [nextPrayer?.time]);

  const durationStr = formatDuration(localRemainingMs);
  const [hours, minutes, seconds] = durationStr.split(':');
  const displayHours = isArabic ? toArabicDigits(hours) : hours;
  const displayMinutes = isArabic ? toArabicDigits(minutes) : minutes;
  const displaySeconds = isArabic ? toArabicDigits(seconds) : seconds;

  const totalInterval = (nextPrayer?.time && currentPrayer?.time)
    ? Math.max(1, nextPrayer.time.getTime() - currentPrayer.time.getTime())
    : null;
  const effectiveProgress = totalInterval
    ? Math.min(100, Math.max(0, ((totalInterval - localRemainingMs) / totalInterval) * 100))
    : progressPercent;

  const handlePlayAdhanPreview = () => {
    audioService.playAdhan(nextPrayer.id, settings.audio);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-900 border border-emerald-700/40 p-6 md:p-8 shadow-2xl shadow-emerald-950/80">
      {/* Decorative Islamic Arch / Star Background Effect */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Column: Prayer Identification & Dates */}
        <div className={`flex flex-col items-center ${isArabic ? 'md:items-start md:text-right' : 'md:items-start md:text-left'} text-center space-y-2`}>
          {/* Hijri & Gregorian Date Badges */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/30 font-arabic tracking-wide">
              {hijriInfo.formattedAr}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium bg-emerald-900/60 text-emerald-200 border border-emerald-700/40 ${isArabic ? 'font-arabic' : ''}`}>
              {isArabic
                ? new Date().toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                : hijriInfo.formattedEn}
            </span>
            {hijriInfo.isFriday && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-emerald-950">
                {t('jumuaMubarak', language)}
              </span>
            )}
            {hijriInfo.isWhiteDay && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
                {t('ayyamAlBeed', language)}
              </span>
            )}
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400 text-xs font-medium uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isArabic
                  ? nextPrayer.id === 'sunrise'
                    ? 'الوقت المتبقي للشروق'
                    : 'الوقت المتبقي للصلاة القادمة'
                  : 'Next Prayer in'}
              </span>
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
                {isArabic ? nextPrayer.arabicName : nextPrayer.name}
              </h1>
              {!isArabic && (
                <span className="text-2xl md:text-3xl font-bold font-calligraphy text-amber-400">
                  {nextPrayer.arabicName}
                </span>
              )}
            </div>
            <p className="text-sm text-emerald-300/90 mt-1 font-medium">
              {isArabic ? (
                <>
                  {nextPrayer.id === 'sunrise' ? 'موعد الشروق' : 'موعد الأذان'}{' '}
                  <span className="font-bold text-white">{timeFormatted}</span> • الوقت الحالي:{' '}
                  <span className="text-amber-300 font-semibold">{currentPrayer?.arabicName || 'الليل'}</span>
                </>
              ) : (
                <>
                  Scheduled for <span className="font-bold text-white">{timeFormatted}</span> • Currently in{' '}
                  <span className="text-amber-300 font-semibold">{currentPrayer?.name || 'Night'}</span> period
                </>
              )}
            </p>
          </div>
        </div>

        {/* Center / Right: Countdown Display */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3" dir="ltr">
            {/* Hours */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-16 sm:w-16 sm:h-18 md:w-20 md:h-22 rounded-2xl bg-emerald-900/80 border border-emerald-600/40 flex items-center justify-center shadow-inner">
                <span className={`text-xl sm:text-2xl md:text-4xl font-extrabold ${isArabic ? 'font-arabic' : 'font-mono'} text-amber-300 tracking-wider`}>
                  {displayHours}
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] uppercase font-bold text-emerald-400 mt-1 tracking-wider">
                {isArabic ? 'ساعة' : 'Hours'}
              </span>
            </div>

            <span className="text-xl sm:text-2xl md:text-4xl font-bold text-amber-400/80 mb-5">:</span>

            {/* Minutes */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-16 sm:w-16 sm:h-18 md:w-20 md:h-22 rounded-2xl bg-emerald-900/80 border border-emerald-600/40 flex items-center justify-center shadow-inner">
                <span className={`text-xl sm:text-2xl md:text-4xl font-extrabold ${isArabic ? 'font-arabic' : 'font-mono'} text-amber-300 tracking-wider`}>
                  {displayMinutes}
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] uppercase font-bold text-emerald-400 mt-1 tracking-wider">
                {isArabic ? 'دقيقة' : 'Minutes'}
              </span>
            </div>

            <span className="text-xl sm:text-2xl md:text-4xl font-bold text-amber-400/80 mb-5">:</span>

            {/* Seconds */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-16 sm:w-16 sm:h-18 md:w-20 md:h-22 rounded-2xl bg-emerald-900/80 border border-emerald-600/40 flex items-center justify-center shadow-inner">
                <span className={`text-xl sm:text-2xl md:text-4xl font-extrabold ${isArabic ? 'font-arabic' : 'font-mono'} text-white tracking-wider`}>
                  {displaySeconds}
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] uppercase font-bold text-emerald-400 mt-1 tracking-wider">
                {isArabic ? 'ثانية' : 'Seconds'}
              </span>
            </div>
          </div>

          {/* Quick Adhan Test Button */}
          <button
            onClick={handlePlayAdhanPreview}
            className="mt-4 flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/80 hover:bg-emerald-700 text-xs font-semibold text-emerald-100 hover:text-white border border-emerald-600/50 transition shadow-md cursor-pointer"
            title={isArabic ? 'الاستماع لصوت الأذان' : 'Preview Adhan for next prayer'}
          >
            <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{isArabic ? 'الاستماع للأذان' : 'Preview Next Adhan'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar through the Prayer Interval */}
      <div className="mt-6 pt-4 border-t border-emerald-800/40">
        <div className="flex items-center justify-between text-xs text-emerald-300/80 mb-1.5 font-medium">
          <span>{isArabic ? (currentPrayer?.arabicName || 'الصلاة السابقة') : (currentPrayer?.name || 'Previous Prayer')}</span>
          <span>{isArabic ? `انقضى ${toArabicDigits(Math.round(effectiveProgress))}٪` : `${Math.round(effectiveProgress)}% elapsed`}</span>
          <span>{isArabic ? nextPrayer.arabicName : nextPrayer.name}</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-emerald-950 border border-emerald-800/50 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-400 transition-all duration-1000 shadow-sm"
            style={{ width: `${Math.min(100, Math.max(0, effectiveProgress))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
