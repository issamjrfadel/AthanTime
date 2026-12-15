import React, { useState, useEffect } from 'react';
import { RotateCcw, Volume2, Sparkles, Plus, Award } from 'lucide-react';
import { loadDhikrState, saveDhikrState } from '../services/storageService';
import { audioService } from '../services/audioService';
import { toArabicDigits } from '../services/prayerService';
import { t } from '../services/i18n';
import PostAdhanDua from './PostAdhanDua';

const DHIKR_PRESETS = [
  {
    ar: 'سُبْحَانَ اللَّهِ',
    en: 'SubhanAllah',
    meaning: 'Glory be to Allah',
    descAr: 'تنزيه الله تعالى عن كل نقص',
    defaultTarget: 33
  },
  {
    ar: 'الْحَمْدُ لِلَّهِ',
    en: 'Alhamdulillah',
    meaning: 'All praise is due to Allah',
    descAr: 'الثناء على الله بنعمه وأفضاله',
    defaultTarget: 33
  },
  {
    ar: 'اللَّهُ أَكْبَرُ',
    en: 'Allahu Akbar',
    meaning: 'Allah is the Greatest',
    descAr: 'تعظيم الله وإجلاله فوق كل شيء',
    defaultTarget: 34
  },
  {
    ar: 'أَسْتَغْفِرُ اللَّهَ',
    en: 'Astaghfirullah',
    meaning: 'I seek the forgiveness of Allah',
    descAr: 'طلب المغفرة ومحو الذنوب',
    defaultTarget: 100
  },
  {
    ar: 'لَا إِلَهَ إِلَّا اللَّهُ',
    en: 'La ilaha illallah',
    meaning: 'There is no deity worthy of worship except Allah',
    descAr: 'كلمة التوحيد وأفضل ما قال النبيون',
    defaultTarget: 100
  },
  {
    ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    en: 'Allahumma Salli Ala Muhammad',
    meaning: 'O Allah, send blessings upon Muhammad',
    descAr: 'الصلاة والتسليم على الحبيب المصطفى ﷺ',
    defaultTarget: 100
  },
  {
    ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    en: 'La hawla wa la quwwata illa billah',
    meaning: 'There is no power nor strength except with Allah',
    descAr: 'كنز من كنوز الجنة وتفويض الأمر لله',
    defaultTarget: 33
  }
];

export default function DhikrCounter({ language = 'en' }) {
  const isArabic = language === 'ar';
  const [subTab, setSubTab] = useState('tasbeeh'); // 'tasbeeh' | 'dua'
  const [dhikrState, setDhikrState] = useState(() => loadDhikrState());
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    saveDhikrState(dhikrState);
  }, [dhikrState]);

  const activePreset = DHIKR_PRESETS[dhikrState.activePhraseIndex] || DHIKR_PRESETS[0];

  const handleIncrement = () => {
    const nextCount = dhikrState.count + 1;
    const isCompleted = dhikrState.target > 0 && nextCount === dhikrState.target;

    setPulse(true);
    setTimeout(() => setPulse(false), 200);

    // Audio feedback
    if (isCompleted) {
      audioService.playTakbirChime(0.5);
    } else {
      audioService.playSoftBeep(0.2);
    }

    setDhikrState((prev) => ({
      ...prev,
      count: nextCount,
      totalLifetimeCount: prev.totalLifetimeCount + 1
    }));
  };

  const handleReset = () => {
    setDhikrState((prev) => ({ ...prev, count: 0 }));
  };

  const handleSelectPreset = (index) => {
    const preset = DHIKR_PRESETS[index];
    setDhikrState((prev) => ({
      ...prev,
      activePhraseIndex: index,
      count: 0,
      target: preset.defaultTarget
    }));
  };

  const handleSetTarget = (targetNum) => {
    setDhikrState((prev) => ({ ...prev, target: targetNum }));
  };

  // Target progress percentage
  const progress = dhikrState.target > 0 ? Math.min(100, (dhikrState.count / dhikrState.target) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Subtab navigation */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setSubTab('tasbeeh')}
          className={`px-5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'tasbeeh'
              ? 'bg-emerald-700 text-white shadow-lg ring-1 ring-amber-400/40'
              : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/60'
          }`}
        >
          {t('digitalTasbeeh', language)}
        </button>
        <button
          onClick={() => setSubTab('dua')}
          className={`px-5 py-2 rounded-xl text-xs font-semibold transition ${
            subTab === 'dua'
              ? 'bg-emerald-700 text-white shadow-lg ring-1 ring-amber-400/40'
              : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/60'
          }`}
        >
          {t('postAdhanDuaTab', language)}
        </button>
      </div>

      {subTab === 'dua' ? (
        <PostAdhanDua language={language} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Preset Dhikr List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider px-1">
              {isArabic ? 'اختر الذكر' : 'Select Adhkar (الأذكار)'}
            </h3>
            <div className="space-y-2 max-h-[460px] overflow-y-auto pe-1">
              {DHIKR_PRESETS.map((preset, idx) => {
                const isSelected = dhikrState.activePhraseIndex === idx;
                return (
                  <button
                    key={preset.en}
                    onClick={() => handleSelectPreset(idx)}
                    className={`w-full ${isArabic ? 'text-right' : 'text-left'} p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-800/80 border-amber-400/60 shadow-md ring-1 ring-amber-400/40 text-white'
                        : 'bg-emerald-950/40 hover:bg-emerald-900/40 border-emerald-800/40 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold ${isArabic ? 'font-arabic text-sm' : 'text-xs'} text-amber-200`}>
                        {isArabic ? preset.ar : preset.en}
                      </span>
                      {isArabic ? (
                        <span className="text-[11px] font-semibold text-emerald-300/90 bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-800/50 shrink-0">
                          {toArabicDigits(preset.defaultTarget)}×
                        </span>
                      ) : (
                        <span className="font-arabic text-sm text-emerald-300">
                          {preset.ar}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-emerald-400/80 mt-1 truncate">
                      {isArabic ? preset.descAr : preset.meaning}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center & Right Column: Interactive Digital Tasbeeh Dial */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center p-6 md:p-8 rounded-3xl bg-gradient-to-br from-emerald-950/80 via-teal-950 to-emerald-900/60 border border-emerald-700/40 shadow-2xl">
            {/* Active Dhikr Display */}
            <div className="text-center mb-6">
              <h2 className="text-3xl md:text-4xl font-bold font-calligraphy text-amber-300 leading-relaxed">
                {activePreset.ar}
              </h2>
              <p className="text-sm md:text-base font-semibold text-white mt-1.5">
                {isArabic ? activePreset.descAr : activePreset.en}
              </p>
              {!isArabic && (
                <p className="text-xs text-emerald-300/80 italic mt-0.5">
                  {activePreset.meaning}
                </p>
              )}
            </div>

            {/* Target Selectors */}
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs text-emerald-400 font-semibold me-1">
                {t('targetLabel', language)}
              </span>
              {[33, 99, 100, 0].map((tVal) => (
                <button
                  key={tVal}
                  onClick={() => handleSetTarget(tVal)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    dhikrState.target === tVal
                      ? 'bg-amber-400 text-emerald-950 shadow-md'
                      : 'bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800'
                  }`}
                >
                  {tVal === 0 ? t('freeTarget', language) : (isArabic ? toArabicDigits(tVal) : tVal)}
                </button>
              ))}
            </div>

            {/* Large Tap Counter Circle */}
            <button
              onClick={handleIncrement}
              className={`relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-gradient-to-b from-emerald-800 to-emerald-950 border-4 border-amber-400/50 shadow-2xl shadow-emerald-950 flex flex-col items-center justify-center cursor-pointer transition-transform select-none active:scale-95 ${
                pulse ? 'ring-8 ring-amber-400/40 scale-95' : 'hover:scale-102'
              }`}
            >
              {/* Outer Progress Ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  className="stroke-emerald-900/60"
                  strokeWidth="4"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  className="stroke-amber-400 transition-all duration-300"
                  strokeWidth="4"
                  strokeDasharray="289.02"
                  strokeDashoffset={289.02 - (289.02 * progress) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <span className={`text-4xl md:text-5xl font-black ${isArabic ? 'font-arabic' : 'font-mono'} text-white tracking-wider`}>
                {isArabic ? toArabicDigits(dhikrState.count) : dhikrState.count}
              </span>
              {dhikrState.target > 0 && (
                <span className="text-xs text-amber-300 font-semibold mt-1">
                  {t('ofTarget', language)} {isArabic ? toArabicDigits(dhikrState.target) : dhikrState.target}
                </span>
              )}
              <span className="text-[11px] text-emerald-400/80 uppercase font-bold tracking-wider mt-2">
                {t('tapToCount', language)}
              </span>
            </button>

            {/* Bottom Controls: Reset & Stats */}
            <div className="flex items-center justify-between w-full max-w-xs mt-8 pt-4 border-t border-emerald-800/40">
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold text-emerald-300 hover:text-white transition border border-emerald-700/40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('dhikrReset', language)}</span>
              </button>

              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <Award className="w-4 h-4 text-amber-400" />
                <span>
                  {t('totalLifetime', language)}{' '}
                  <strong className="text-white">
                    {isArabic ? toArabicDigits(dhikrState.totalLifetimeCount) : dhikrState.totalLifetimeCount}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
