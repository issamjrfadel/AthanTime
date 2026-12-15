import React, { useState, useEffect } from 'react';
import { Volume2, Square, Sparkles, BookOpen } from 'lucide-react';
import { audioService } from '../services/audioService';

export default function PostAdhanDua({ language = 'en' }) {
  const isArabic = language === 'ar';
  const [isPlaying, setIsPlaying] = useState(
    audioService.isPlaying && audioService.activePrayerId === 'dua'
  );

  useEffect(() => {
    const unsub = audioService.subscribe((state) => {
      setIsPlaying(state.isPlaying && state.prayerId === 'dua');
    });
    return unsub;
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      audioService.stopAdhan();
    } else {
      audioService.playDuaAfterAdhan(0.85);
    }
  };

  return (
    <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-emerald-950/90 via-teal-950 to-emerald-900/80 border border-emerald-700/40 shadow-2xl space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-800/40 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>{isArabic ? 'الدعاء المأثور عند سماع الأذان' : 'Supplication Upon Hearing the Adhan'}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
            {isArabic ? 'دعاء ما بعد الأذان والوسيلة' : 'Dua After the Adhan (دعاء بعد الأذان)'}
          </h2>
        </div>

        <button
          onClick={handleTogglePlay}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition shadow-lg ${
            isPlaying
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-emerald-950 font-bold'
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{isArabic ? 'إيقاف التلاوة' : 'Stop Recitation'}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isArabic ? 'استماع للدعاء' : 'Listen to Dua'}</span>
            </>
          )}
        </button>
      </div>

      {/* Arabic Script */}
      <div className="p-6 rounded-2xl bg-emerald-900/40 border border-amber-400/30 text-center">
        <p className="font-calligraphy text-2xl md:text-3xl text-amber-200 leading-loose dir-rtl" dir="rtl">
          اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ
        </p>
      </div>

      {/* Transliteration & English Translation (shown in English mode) */}
      {!isArabic && (
        <>
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Transliteration
            </h4>
            <p className="text-sm italic text-emerald-100/90 leading-relaxed font-serif">
              "Allāhumma Rabba hādhihid-da‘wati-t-tāmma, waṣ-ṣalātil-qā’imah, āti Muḥammadan al-wasīlata wal-faḍīlah, wab‘athhu maqāman maḥmūdan-illadhī wa‘adtah."
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              English Translation
            </h4>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              "O Allah, Lord of this perfect call and of the regular prayer which is going to be established! Kindly endow Muhammad with the right of intercession and eminence, and raise him to the praised position which You have promised him."
            </p>
          </div>
        </>
      )}

      {/* Hadith Benefit / Virtue */}
      <div className="p-4 rounded-xl bg-emerald-900/30 border border-emerald-800/40 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-300/90 leading-relaxed">
          {isArabic ? (
            <>
              <span className="font-bold text-amber-300">فضل هذا الدعاء: </span>
              قال رسول الله ﷺ: <span className="font-calligraphy text-sm text-amber-100 font-semibold">«مَنْ قَالَ حِينَ يَسْمَعُ النِّدَاءَ: اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلاَةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ، حَلَّتْ لَهُ شَفَاعَتِي يَوْمَ الْقِيَامَةِ»</span>.
              <span className="block mt-1 text-[11px] text-emerald-400/70 font-semibold">[صحيح البخاري ٦١٤]</span>
            </>
          ) : (
            <>
              <span className="font-bold text-amber-300">Virtue of this Dua: </span>
              The Messenger of Allah ﷺ said: <span className="italic">"Whoever says this after hearing the call to prayer, my intercession will be permissible for him on the Day of Resurrection."</span>
              <span className="block mt-1 text-[11px] text-emerald-400/70 font-semibold">[Sahih al-Bukhari 614]</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
