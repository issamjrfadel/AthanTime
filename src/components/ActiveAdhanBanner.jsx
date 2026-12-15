import React, { useEffect, useState } from 'react';
import { Volume2, Square, BookOpen } from 'lucide-react';
import { audioService } from '../services/audioService';

const PRAYER_NAMES_AR = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء'
};

export default function ActiveAdhanBanner({ onOpenDua, language = 'en' }) {
  const isArabic = language === 'ar';
  const [audioState, setAudioState] = useState({
    isPlaying: audioService.isPlaying,
    prayerId: audioService.activePrayerId,
    reciterName: audioService.activeReciterName,
    reciterNameAr: audioService.activeReciterNameAr
  });

  useEffect(() => {
    const unsub = audioService.subscribe((state) => {
      setAudioState(state);
    });
    return unsub;
  }, []);

  if (!audioState.isPlaying) return null;

  const prayerLabel = audioState.prayerId && !['dua', 'test', 'startup'].includes(audioState.prayerId)
    ? `(${isArabic ? (PRAYER_NAMES_AR[audioState.prayerId] || audioState.prayerId) : audioState.prayerId.toUpperCase()})`
    : '';

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-amber-600 via-emerald-700 to-teal-800 text-white px-5 py-3 shadow-xl border-b border-amber-400/40 animate-slide-down flex items-center justify-between z-40">
      {/* Background glow & wave */}
      <div className="flex items-center gap-4">
        {/* Animated equalizer waves */}
        <div className="flex items-end gap-1 h-6">
          <span className="w-1 bg-amber-300 rounded-full animate-bounce h-3"></span>
          <span className="w-1 bg-amber-200 rounded-full animate-bounce delay-75 h-5"></span>
          <span className="w-1 bg-amber-400 rounded-full animate-bounce delay-150 h-6"></span>
          <span className="w-1 bg-amber-200 rounded-full animate-bounce delay-200 h-4"></span>
          <span className="w-1 bg-amber-300 rounded-full animate-bounce delay-100 h-2"></span>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span className="font-bold text-sm tracking-wide uppercase text-amber-200">
              {audioState.prayerId === 'dua'
                ? (isArabic ? 'دعاء ما بعد الأذان' : 'Playing Post-Adhan Dua')
                : audioState.prayerId === 'startup'
                ? (isArabic ? 'تلاوة البسملة' : 'Startup Audio')
                : (isArabic ? 'الأذان يُرفع الآن' : 'Adhan is Playing')}
            </span>
          </div>
          <p className="text-xs text-emerald-100 font-medium">
            {isArabic ? (audioState.reciterNameAr || audioState.reciterName) : audioState.reciterName} {prayerLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {audioState.prayerId !== 'startup' && (
          <button
            onClick={onOpenDua}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-900 text-xs font-medium text-amber-200 hover:text-white border border-emerald-600/50 transition shadow"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isArabic ? 'دعاء بعد الأذان' : 'Post-Adhan Dua'}</span>
          </button>
        )}

        <button
          onClick={() => audioService.stopAdhan()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white shadow-lg transition"
        >
          <Square className="w-3.5 h-3.5 fill-white" />
          <span>{isArabic ? 'إيقاف' : 'Stop'}</span>
        </button>
      </div>
    </div>
  );
}
