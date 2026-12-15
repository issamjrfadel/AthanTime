import React from 'react';
import {
  Sunrise,
  Sun,
  SunMedium,
  CloudSun,
  Sunset,
  Moon,
  Volume2,
  Volume1,
  Bell,
  VolumeX,
  Play,
  Square,
  CheckCircle2
} from 'lucide-react';
import { formatPrayerTime } from '../services/prayerService';
import { audioService } from '../services/audioService';

const ICON_MAP = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuhr: SunMedium,
  asr: CloudSun,
  maghrib: Sunset,
  isha: Moon
};

export default function PrayerCard({
  prayer,
  currentPrayerId,
  nextPrayerId,
  is24Hour,
  audioMode = 'full',
  onUpdateAudioMode,
  audioPlayingState,
  language = 'en'
}) {
  const isArabic = language === 'ar';
  const Icon = ICON_MAP[prayer.id] || Sun;
  const isCurrent = currentPrayerId === prayer.id;
  const isNext = nextPrayerId === prayer.id;
  const isSunrise = prayer.id === 'sunrise';
  const isAudioPlayingThis = audioPlayingState?.isPlaying && audioPlayingState?.prayerId === prayer.id;

  const cycleSoundMode = (e) => {
    e.stopPropagation();
    if (isSunrise) return;
    const modes = ['full', 'takbir', 'beep', 'silent', 'off'];
    const currentIdx = modes.indexOf(audioMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    if (onUpdateAudioMode) {
      onUpdateAudioMode(prayer.id, nextMode);
    }
  };

  const handlePlayPreview = (e) => {
    e.stopPropagation();
    if (isAudioPlayingThis) {
      audioService.stopAdhan();
    } else {
      audioService.playAdhan(prayer.id, { perPrayer: { [prayer.id]: 'full' }, volume: 0.85 });
    }
  };

  const getSoundModeIcon = () => {
    if (isSunrise) return null;
    switch (audioMode) {
      case 'full':
        return <Volume2 className="w-3.5 h-3.5 text-amber-400" title={isArabic ? 'أذان كامل' : "Full Adhan"} />;
      case 'takbir':
        return <Volume1 className="w-3.5 h-3.5 text-teal-300" title={isArabic ? 'تكبير فقط' : "Takbir Alert Only"} />;
      case 'beep':
        return <Bell className="w-3.5 h-3.5 text-blue-300" title={isArabic ? 'تنبيه هادئ' : "Soft Beep Alert"} />;
      case 'silent':
        return <VolumeX className="w-3.5 h-3.5 text-emerald-400/60" title={isArabic ? 'إشعار صامت فقط' : "Silent Notification Only"} />;
      case 'off':
        return <VolumeX className="w-3.5 h-3.5 text-red-400" title={isArabic ? 'تنبيهات معطلة' : "Alerts Disabled"} />;
      default:
        return <Volume2 className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl p-4 transition-all duration-300 border ${
        isCurrent
          ? 'bg-gradient-to-br from-emerald-900/90 to-emerald-950 border-emerald-400/60 shadow-lg shadow-emerald-900/50 ring-1 ring-emerald-400/40'
          : isNext
          ? 'bg-gradient-to-br from-emerald-950/80 to-teal-950/80 border-amber-400/50 shadow-md shadow-emerald-950/60 ring-1 ring-amber-400/30'
          : 'bg-emerald-950/40 hover:bg-emerald-900/40 border-emerald-800/40 text-emerald-100'
      }`}
    >
      {/* Top row: Icon, Name, Arabic & Status Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              isCurrent
                ? 'bg-emerald-500 text-emerald-950 font-bold'
                : isNext
                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                : 'bg-emerald-900/50 text-emerald-300'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white tracking-wide">
                {isArabic ? prayer.arabicName : prayer.name}
              </span>
              {!isArabic && (
                <span className="text-xs font-calligraphy text-amber-300/80 font-medium">
                  {prayer.arabicName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isCurrent && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 animate-pulse">
                  {isArabic ? 'الآن' : 'Current'}
                </span>
              )}
              {isNext && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  {isArabic ? 'القادمة' : 'Next'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Time display */}
        <div className={isArabic ? 'text-left' : 'text-right'}>
          <div className={`text-lg md:text-xl font-black text-white tabular-nums ${isArabic ? 'font-arabic' : 'font-mono'} tracking-tight`}>
            {formatPrayerTime(prayer.time, is24Hour, language)}
          </div>
        </div>
      </div>

      {/* Bottom row: Sound mode selector and Preview action */}
      <div className="mt-3 pt-2.5 border-t border-emerald-800/30 flex items-center justify-between text-xs">
        {!isSunrise ? (
          <button
            onClick={cycleSoundMode}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-900/50 hover:bg-emerald-800/70 border border-emerald-700/40 transition text-emerald-200 text-[11px] cursor-pointer"
            title={
              isArabic
                ? 'انقر للتبديل: أذان كامل ← تكبير فقط ← تنبيه هادئ ← صامت ← معطّل'
                : 'Click to cycle sound mode: Full Adhan -> Takbir -> Beep -> Silent -> Off'
            }
          >
            {getSoundModeIcon()}
            <span>
              {audioMode === 'full'
                ? (isArabic ? 'أذان كامل' : 'Full Adhan')
                : audioMode === 'takbir'
                ? (isArabic ? 'تكبير فقط' : 'Takbir')
                : audioMode === 'beep'
                ? (isArabic ? 'تنبيه هادئ' : 'Beep')
                : audioMode === 'silent'
                ? (isArabic ? 'صامت' : 'Silent')
                : (isArabic ? 'معطّل' : 'Off')}
            </span>
          </button>
        ) : (
          <span className="text-[11px] text-emerald-400/60 italic">
            {isArabic ? 'لا أذان لوقت الشروق' : 'No Adhan for Sunrise'}
          </span>
        )}

        {!isSunrise && (
          <button
            onClick={handlePlayPreview}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
              isAudioPlayingThis
                ? 'bg-red-600 text-white font-semibold'
                : 'bg-emerald-800/40 hover:bg-emerald-700/60 text-emerald-300 hover:text-white'
            }`}
            title={isAudioPlayingThis ? (isArabic ? 'إيقاف الأذان' : 'Stop') : (isArabic ? 'تشغيل الأذان' : 'Play Adhan audio')}
          >
            {isAudioPlayingThis ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>{isArabic ? 'إيقاف' : 'Stop'}</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current text-amber-400" />
                <span>{isArabic ? 'تشغيل' : 'Play'}</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
