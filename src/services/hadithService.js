/**
 * Service for fetching and displaying Hadith of the Day
 * Supports the Sunnah.com API (https://api.sunnah.com/v1/hadiths/random)
 * with robust offline & fallback curated authentic Hadiths from Sahih al-Bukhari,
 * Sahih Muslim, and other authentic classical collections.
 */

export const CURATED_HADITHS = [
  {
    id: 'bukhari-1',
    narrator: 'Umar ibn al-Khattab (رضي الله عنه)',
    narratorAr: 'عمر بن الخطاب رضي الله عنه',
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ.',
    english: 'Actions are judged by intentions, and every person will have only that which he intended. So whoever emigrated for worldly benefits or for a woman to marry, his emigration was for that what he emigrated for.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 1,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:1'
  },
  {
    id: 'muslim-223',
    narrator: 'Abu Malik al-Ash’ari (رضي الله عنه)',
    narratorAr: 'أبو مالك الأشعري رضي الله عنه',
    arabic: 'الطُّهُورُ شَطْرُ الإِيمَانِ، وَالْحَمْدُ لِلَّهِ تَمْلأُ الْمِيزَانَ، وَسُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ تَمْلآنِ - أَوْ تَمْلأُ - مَا بَيْنَ السَّمَوَاتِ وَالأَرْضِ، وَالصَّلاَةُ نُورٌ، وَالصَّدَقَةُ بُرْهَانٌ، وَالصَّبْرُ ضِيَاءٌ، وَالْقُرْآنُ حُجَّةٌ لَكَ أَوْ عَلَيْكَ، كُلُّ النَّاسِ يَغْدُو فَبَائِعٌ نَفْسَهُ فَمُعْتِقُهَا أَوْ مُوبِقُهَا.',
    english: 'Purity is half of faith. Al-hamdu lillah (praise be to Allah) fills the scale. Subhan Allah and al-hamdu lillah fill whatever is between the heavens and the earth. Prayer is light, charity is proof, patience is illumination, and the Quran is an argument for you or against you. Every person starts his day as a vendor of his soul, either freeing it or destroying it.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 223,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:223'
  },
  {
    id: 'bukhari-13',
    narrator: 'Anas ibn Malik (رضي الله عنه)',
    narratorAr: 'أنس بن مالك رضي الله عنه',
    arabic: 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.',
    english: 'None of you truly believes until he loves for his brother what he loves for himself.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 13,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:13'
  },
  {
    id: 'bukhari-6018',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ، وَمَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيُكْرِمْ جَارَهُ، وَمَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيُكْرِمْ ضَيْفَهُ.',
    english: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent. And whoever believes in Allah and the Last Day, let him be generous to his neighbor. And whoever believes in Allah and the Last Day, let him be generous to his guest.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 6018,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:6018'
  },
  {
    id: 'bukhari-5027',
    narrator: 'Uthman ibn Affan (رضي الله عنه)',
    narratorAr: 'عثمان بن عفان رضي الله عنه',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
    english: 'The best among you are those who learn the Quran and teach it to others.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 5027,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:5027'
  },
  {
    id: 'muslim-2699',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً مِنْ كُرَبِ الدُّنْيَا نَفَّسَ اللَّهُ عَنْهُ كُرْبَةً مِنْ كُرَبِ يَوْمِ الْقِيَامَةِ، وَمَنْ يَسَّرَ عَلَى مُعْسِرٍ يَسَّرَ اللَّهُ عَلَيْهِ فِي الدُّنْيَا وَالآخِرَةِ، وَمَنْ سَتَرَ مُسْلِمًا سَتَرَهُ اللَّهُ فِي الدُّنْيَا وَالآخِرَةِ، وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ، وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.',
    english: 'Whoever relieves a believer of a distress from the distresses of this world, Allah will relieve him of a distress from the distresses of the Day of Resurrection. Whoever eases the hardship of an insolvent person, Allah will ease his hardship in this world and the Hereafter. And whoever covers the faults of a Muslim, Allah will cover his faults in this world and the Hereafter. Allah helps His servant as long as the servant helps his brother. And whoever treads a path seeking knowledge, Allah will make easy for him the path to Paradise.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 2699,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:2699'
  },
  {
    id: 'tirmidhi-1987',
    narrator: 'Abdullah ibn Mas’ud (رضي الله عنه)',
    narratorAr: 'عبد الله بن مسعود رضي الله عنه',
    arabic: 'عَلَيْكُمْ بِالصِّدْقِ، فَإِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ، وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ، وَمَا يَزَالُ الرَّجُلُ يَصْدُقُ وَيَتَحَرَّى الصِّدْقَ حَتَّى يُكْتَبَ عِنْدَ اللَّهِ صِدِّيقًا.',
    english: 'Adhere to truthfulness, for truthfulness leads to righteousness, and righteousness leads to Paradise. A person continues to tell the truth and aims for honesty until he is written before Allah as a truthful person (Siddiq).',
    book: 'Jami` at-Tirmidhi',
    bookArabic: 'جامع الترمذي',
    hadithNumber: 1987,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/tirmidhi:1987'
  },
  {
    id: 'bukhari-6464',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
    english: 'Two phrases are light on the tongue, heavy on the scale, and beloved to the Most Merciful: Subhan Allahi wa bihamdihi (Glory be to Allah and His praise), Subhan Allahil-Adhim (Glory be to Allah the Almighty).',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 6464,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:6464'
  },
  {
    id: 'muslim-2564',
    narrator: 'An-Nawwas ibn Sam’an (رضي الله عنه)',
    narratorAr: 'النواس بن سمعان رضي الله عنه',
    arabic: 'الْبِرُّ حُسْنُ الْخُلُقِ، وَالإِثْمُ مَا حَاكَ فِي صَدْرِكَ وَكَرِهْتَ أَنْ يَطَّلِعَ عَلَيْهِ النَّاسُ.',
    english: 'Righteousness is good character, and sin is that which wavers in your heart and you dislike people finding out about it.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 2564,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:2564'
  },
  {
    id: 'bukhari-6412',
    narrator: 'Ibn Abbas (رضي الله عنهما)',
    narratorAr: 'عبد الله بن عباس رضي الله عنهما',
    arabic: 'نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ: الصِّحَّةُ وَالْفَرَاغُ.',
    english: 'There are two blessings which many people lose out on: good health and free time.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 6412,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:6412'
  },
  {
    id: 'tirmidhi-2516',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'مِنْ حُسْنِ إِسْلاَمِ الْمَرْءِ تَرْكُهُ مَا لاَ يَعْنِيهِ.',
    english: 'Part of the excellence of a person’s Islam is that he leaves alone that which does not concern him.',
    book: 'Jami` at-Tirmidhi',
    bookArabic: 'جامع الترمذي',
    hadithNumber: 2317,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/tirmidhi:2317'
  },
  {
    id: 'bukhari-6011',
    narrator: 'Jarir ibn Abdullah (رضي الله عنه)',
    narratorAr: 'جرير بن عبد الله رضي الله عنه',
    arabic: 'مَنْ لاَ يَرْحَمُ لاَ يُرْحَمُ.',
    english: 'He who does not show mercy to others will not be shown mercy.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 6011,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:6011'
  },
  {
    id: 'bukhari-528',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'أَرَأَيْتُمْ لَوْ أَنَّ نَهْرًا بِبَابِ أَحَدِكُمْ يَغْتَسِلُ فِيهِ كُلَّ يَوْمٍ خَمْسًا، مَا تَقُولُ ذَلِكَ يُبْقِي مِنْ دَرَنِهِ؟ قَالُوا لاَ يُبْقِي مِنْ دَرَنِهِ شَيْئًا. قَالَ فَذَلِكَ مِثْلُ الصَّلَوَاتِ الْخَمْسِ، يَمْحُو اللَّهُ بِهَا الْخَطَايَا.',
    english: 'Consider: If there were a river at the door of one of you in which he bathed five times a day, would any of his dirt remain? They said: Nothing of his dirt would remain. He said: That is the likeness of the five daily prayers; Allah wipes away sins with them.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 528,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:528'
  },
  {
    id: 'muslim-657',
    narrator: 'Jundob ibn Abdullah (رضي الله عنه)',
    narratorAr: 'جندب بن عبد الله رضي الله عنه',
    arabic: 'مَنْ صَلَّى صَلاَةَ الصُّبْحِ فَهُوَ فِي ذِمَّةِ اللَّهِ، فَلاَ يَطْلُبَنَّكُمُ اللَّهُ مِنْ ذِمَّتِهِ بِشَىْءٍ.',
    english: 'Whoever prays the morning prayer (Fajr) is under the care and protection of Allah. So be mindful that Allah does not call you to account for infringing upon His protection.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 657,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:657'
  },
  {
    id: 'bukhari-6407',
    narrator: 'Abu Musa al-Ash’ari (رضي الله عنه)',
    narratorAr: 'أبو موسى الأشعري رضي الله عنه',
    arabic: 'مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لاَ يَذْكُرُ رَبَّهُ مَثَلُ الْحَىِّ وَالْمَيِّتِ.',
    english: 'The likeness of the one who remembers his Lord and the one who does not remember his Lord is like that of the living and the dead.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 6407,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:6407'
  },
  {
    id: 'tirmidhi-1956',
    narrator: 'Abu Dharr (رضي الله عنه)',
    narratorAr: 'أبو ذر الغفاري رضي الله عنه',
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ، وَأَمْرُكَ بِالْمَعْرُوفِ وَنَهْيُكَ عَنِ الْمُنْكَرِ صَدَقَةٌ.',
    english: 'Your smiling in the face of your brother is charity for you, and your enjoining good and forbidding wrong is charity for you.',
    book: 'Jami` at-Tirmidhi',
    bookArabic: 'جامع الترمذي',
    hadithNumber: 1956,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/tirmidhi:1956'
  },
  {
    id: 'muslim-2588',
    narrator: 'Aisha (رضي الله عنها)',
    narratorAr: 'عائشة رضي الله عنها',
    arabic: 'إِنَّ الرِّفْقَ لاَ يَكُونُ فِي شَىْءٍ إِلاَّ زَانَهُ، وَلاَ يُنْزَعُ مِنْ شَىْءٍ إِلاَّ شَانَهُ.',
    english: 'Kindness is not found in anything except that it beautifies it, and it is not removed from anything except that it blemishes it.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 2588,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:2588'
  },
  {
    id: 'muslim-771',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ، فَأَكْثِرُوا الدُّعَاءَ.',
    english: 'The nearest a servant comes to his Lord is while he is prostrating (in Sujood), so make abundant supplication then.',
    book: 'Sahih Muslim',
    bookArabic: 'صحيح مسلم',
    hadithNumber: 771,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/muslim:771'
  },
  {
    id: 'bukhari-5971',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'جَاءَ رَجُلٌ إِلَى رَسُولِ اللَّهِ ﷺ فَقَالَ: يَا رَسُولَ اللَّهِ مَنْ أَحَقُّ النَّاسِ بِحُسْنِ صَحَابَتِي؟ قَالَ: «أُمُّكَ». قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أُمُّكَ». قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أُمُّكَ». قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أَبُوكَ».',
    english: 'A man came to the Messenger of Allah ﷺ and said: O Messenger of Allah, who among the people is most deserving of my good companionship? He said: Your mother. The man said: Then who? He said: Then your mother. The man said: Then who? He said: Then your mother. The man said: Then who? He said: Then your father.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 5971,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:5971'
  },
  {
    id: 'tirmidhi-2517',
    narrator: 'Ibn Abbas (رضي الله عنهما)',
    narratorAr: 'عبد الله بن عباس رضي الله عنهما',
    arabic: 'احْفَظِ اللَّهَ يَحْفَظْكَ، احْفَظِ اللَّهَ تَجِدْهُ تُجَاهَكَ، إِذَا سَأَلْتَ فَاسْأَلِ اللَّهَ، وَإِذَا اسْتَعَنْتَ فَاسْتَعِنْ بِاللَّهِ، وَاعْلَمْ أَنَّ الأُمَّةَ لَوْ اجْتَمَعَتْ عَلَى أَنْ يَنْفَعُوكَ بِشَيْءٍ لَمْ يَنْفَعُوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ لَكَ.',
    english: 'Be mindful of Allah and He will protect you. Be mindful of Allah and you will find Him before you. If you ask, ask of Allah; if you seek help, seek help of Allah. And know that if the entire nation were to gather to benefit you with something, they could not benefit you except with what Allah has already written for you.',
    book: 'Jami` at-Tirmidhi',
    bookArabic: 'جامع الترمذي',
    hadithNumber: 2516,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/tirmidhi:2516'
  },
  {
    id: 'bukhari-39',
    narrator: 'Abu Hurairah (رضي الله عنه)',
    narratorAr: 'أبو هريرة رضي الله عنه',
    arabic: 'إِنَّ الدِّينَ يُسْرٌ، وَلَنْ يُشَادَّ الدِّينَ أَحَدٌ إِلاَّ غَلَبَهُ، فَسَدِّدُوا وَقَارِبُوا وَأَبْشِرُوا، وَاسْتَعِينُوا بِالْغَدْوَةِ وَالرَّوْحَةِ وَشَىْءٍ مِنَ الدُّلْجَةِ.',
    english: 'Indeed, this religion is easy, and no one overburdens themselves with religion except that it overwhelms them. So follow a moderate path, aim for perfection, receive glad tidings, and seek help in prayer in the morning, in the evening, and a portion of the night.',
    book: 'Sahih al-Bukhari',
    bookArabic: 'صحيح البخاري',
    hadithNumber: 39,
    grade: 'Sahih (صحيح)',
    sunnahUrl: 'https://sunnah.com/bukhari:39'
  }
];

const HADITH_CACHE_KEY = 'athantime_daily_hadith';

/**
 * Strips HTML tags often present in API responses
 */
function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Fetches a random hadith from the Sunnah.com API if an API key is provided
 */
async function fetchFromSunnahApi(apiKey) {
  if (!apiKey || apiKey.trim().length === 0) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch('https://api.sunnah.com/v1/hadiths/random', {
      headers: {
        'x-api-key': apiKey.trim(),
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && (data.hadith || data.hadithNumber)) {
        const arabicPart = Array.isArray(data.hadith) ? data.hadith.find(h => h.lang === 'ar') : null;
        const englishPart = Array.isArray(data.hadith) ? data.hadith.find(h => h.lang === 'en') : null;

        const collectionName = data.collection || 'Hadith Collection';
        const num = data.hadithNumber || 1;

        return {
          id: `sunnah-${collectionName}-${num}`,
          narrator: stripHtml(englishPart?.narrator || 'The Prophet (ﷺ)'),
          arabic: stripHtml(arabicPart?.body || data.bodyArabic || ''),
          english: stripHtml(englishPart?.body || data.bodyEnglish || ''),
          book: collectionName.charAt(0).toUpperCase() + collectionName.slice(1),
          bookArabic: 'مجموعة الحديث',
          hadithNumber: num,
          grade: data.grade || 'Sahih (صحيح)',
          sunnahUrl: `https://sunnah.com/${collectionName}:${num}`
        };
      }
    }
  } catch (err) {
    console.warn('Sunnah.com API request failed, using curated fallback:', err.message);
  }
  return null;
}

/**
 * Returns a deterministic hadith for today or a newly selected random hadith
 */
export async function getDailyHadith(options = {}) {
  const { forceRefresh = false, apiKey = '' } = options;
  const todayKey = new Date().toISOString().slice(0, 10);

  // If cached for today and not forcing refresh, return cached
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(HADITH_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.date === todayKey && parsed.hadith) {
          return parsed.hadith;
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  // 1. Try Sunnah.com API if user provided an API key
  if (apiKey) {
    const apiHadith = await fetchFromSunnahApi(apiKey);
    if (apiHadith && (apiHadith.arabic || apiHadith.english)) {
      try {
        localStorage.setItem(HADITH_CACHE_KEY, JSON.stringify({ date: todayKey, hadith: apiHadith }));
      } catch {}
      return apiHadith;
    }
  }

  // 2. Curated Authentic Hadiths (deterministic by day of year, or random on refresh)
  let selected = null;
  if (forceRefresh) {
    // Pick random different from current
    const randomIndex = Math.floor(Math.random() * CURATED_HADITHS.length);
    selected = CURATED_HADITHS[randomIndex];
  } else {
    // Deterministic hadith for today
    const dayOfYear = Math.floor(
      (new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
    );
    selected = CURATED_HADITHS[dayOfYear % CURATED_HADITHS.length];
  }

  try {
    localStorage.setItem(HADITH_CACHE_KEY, JSON.stringify({ date: todayKey, hadith: selected }));
  } catch {}

  return selected;
}
