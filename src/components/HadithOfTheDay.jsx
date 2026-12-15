import React, { useState, useEffect } from 'react';
import { BookOpen, RefreshCw, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { getDailyHadith } from '../services/hadithService';
import { toArabicDigits } from '../services/prayerService';
import { t } from '../services/i18n';

export default function HadithOfTheDay({ language = 'en', apiKey = '' }) {
  const [hadith, setHadith] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    getDailyHadith({ apiKey }).then((res) => {
      if (isMounted) {
        setHadith(res);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [apiKey]);

  const handleNextHadith = async () => {
    setIsLoading(true);
    const next = await getDailyHadith({ forceRefresh: true, apiKey });
    setHadith(next);
    setIsLoading(false);
  };

  const handleCopy = () => {
    if (!hadith) return;
    const textToCopy = `"${hadith.arabic}"\n\n"${hadith.english}"\n\n— ${hadith.narrator} [${hadith.book} #${hadith.hadithNumber}]`;
    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenSunnah = () => {
    if (!hadith?.sunnahUrl) return;
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(hadith.sunnahUrl);
    } else {
      window.open(hadith.sunnahUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (!hadith && !isLoading) return null;

  const isArabic = language === 'ar';

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/90 via-teal-950/80 to-emerald-950/90 border border-emerald-700/50 shadow-xl shadow-emerald-950/80 p-5 md:p-6 transition-all group">
      {/* Subtle decorative Islamic arch background watermark */}
      <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-emerald-800/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center shadow-inner">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm md:text-base font-bold text-white tracking-wide">
                {t('hadithOfTheDay', language)}
              </h3>
              {!isArabic && (
                <span className="text-[11px] font-semibold text-amber-300/90 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30 font-arabic">
                  حديث اليوم
                </span>
              )}
            </div>
            <span className="text-[11px] text-emerald-300/80">
              {t('hadithPropheticGuidance', language)}
            </span>
          </div>
        </div>

        {/* Action buttons: Next, Copy, Open on Sunnah */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleNextHadith}
            disabled={isLoading}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-200 hover:text-white border border-emerald-700/40 text-xs font-medium transition cursor-pointer shadow-sm disabled:opacity-50"
            title={t('hadithNext', language)}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{t('hadithNext', language)}</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-200 hover:text-white border border-emerald-700/40 text-xs font-medium transition cursor-pointer shadow-sm"
            title={t('hadithCopy', language)}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? t('hadithCopied', language) : t('hadithCopy', language)}</span>
          </button>

          {hadith?.sunnahUrl && (
            <button
              onClick={handleOpenSunnah}
              className="p-1.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-300 hover:text-amber-300 border border-emerald-700/40 transition cursor-pointer shadow-sm"
              title={t('hadithViewOnSunnah', language)}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Hadith Content */}
      {isLoading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-2 text-emerald-300/70 text-xs animate-pulse">
          <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
          <span>{t('loading', language)}</span>
        </div>
      ) : (
        hadith && (
          <div className="space-y-4">
            {/* Arabic Matn */}
            <div
              dir="rtl"
              className="text-right font-calligraphy text-lg md:text-xl lg:text-2xl leading-loose text-amber-100 font-semibold selection:bg-amber-500/30 selection:text-white"
            >
              {hadith.arabic}
            </div>

            {/* English Translation (shown in English mode) */}
            {!isArabic && (
              <div
                dir="ltr"
                className="text-left text-xs md:text-sm text-emerald-100/90 leading-relaxed font-sans border-l-2 border-amber-400/50 pl-3 py-0.5"
              >
                "{hadith.english}"
              </div>
            )}

            {/* Attribution & Reference Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-800/30 text-[11px] text-emerald-300/80">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-amber-300/90 font-medium">
                  {t('hadithNarratedBy', language)}:
                </span>
                <span className="text-white font-medium">
                  {isArabic ? (hadith.narratorAr || hadith.narrator) : hadith.narrator}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${isArabic ? 'font-arabic' : 'font-mono'} bg-emerald-900/90 text-amber-300 border border-emerald-700/60`}>
                  <span>{isArabic && hadith.bookArabic ? hadith.bookArabic : hadith.book}</span>
                  <span>{isArabic ? `رقم ${toArabicDigits(hadith.hadithNumber)}` : `#${hadith.hadithNumber}`}</span>
                </span>
                {hadith.grade && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-900/60 text-teal-200 border border-teal-700/40">
                    {isArabic
                      ? hadith.grade.toLowerCase().includes('sahih') ? 'صحيح' : hadith.grade
                      : hadith.grade.replace(/\s*\(صحيح\)/, '')}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
