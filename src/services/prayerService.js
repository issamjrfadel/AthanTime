import * as adhan from 'adhan';

/**
 * Creates calculation parameters based on method ID and madhab
 */
export function getCalculationParameters(methodId = 'NorthAmerica', madhab = 'Shafi', highLatRule = 'MiddleOfTheNight') {
  let params;
  switch (methodId) {
    case 'MuslimWorldLeague':
      params = adhan.CalculationMethod.MuslimWorldLeague();
      break;
    case 'Egyptian':
      params = adhan.CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = adhan.CalculationMethod.Karachi();
      break;
    case 'UmmAlQura':
      params = adhan.CalculationMethod.UmmAlQura();
      break;
    case 'Dubai':
      params = adhan.CalculationMethod.Dubai();
      break;
    case 'MoonsightingCommittee':
      params = adhan.CalculationMethod.MoonsightingCommittee();
      break;
    case 'NorthAmerica':
      params = adhan.CalculationMethod.NorthAmerica();
      break;
    case 'Kuwait':
      params = adhan.CalculationMethod.Kuwait();
      break;
    case 'Qatar':
      params = adhan.CalculationMethod.Qatar();
      break;
    case 'Singapore':
      params = adhan.CalculationMethod.Singapore();
      break;
    case 'Turkey':
      params = adhan.CalculationMethod.Turkey();
      break;
    default:
      params = adhan.CalculationMethod.NorthAmerica();
      break;
  }

  // Set Madhab for Asr
  if (madhab === 'Hanafi') {
    params.madhab = adhan.Madhab.Hanafi;
  } else {
    params.madhab = adhan.Madhab.Shafi;
  }

  // High Latitude Rule
  if (highLatRule === 'SeventhOfTheNight') {
    params.highLatitudeRule = adhan.HighLatitudeRule.SeventhOfTheNight;
  } else if (highLatRule === 'TwilightAngle') {
    params.highLatitudeRule = adhan.HighLatitudeRule.TwilightAngle;
  } else if (highLatRule === 'recommended') {
    params.highLatitudeRule = adhan.HighLatitudeRule.recommended(new adhan.Coordinates(0, 0));
  } else {
    params.highLatitudeRule = adhan.HighLatitudeRule.MiddleOfTheNight;
  }

  return params;
}

/**
 * Calculates prayer times for a given day with minute adjustments
 */
export function calculatePrayerTimes(date, coordinates, options = {}) {
  const {
    method = 'NorthAmerica',
    madhab = 'Shafi',
    highLatRule = 'MiddleOfTheNight',
    adjustments = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }
  } = options;

  const coords = new adhan.Coordinates(coordinates.lat, coordinates.lng);
  const params = getCalculationParameters(method, madhab, highLatRule);

  // Apply minute adjustments
  if (adjustments) {
    params.adjustments.fajr = adjustments.fajr || 0;
    params.adjustments.sunrise = adjustments.sunrise || 0;
    params.adjustments.dhuhr = adjustments.dhuhr || 0;
    params.adjustments.asr = adjustments.asr || 0;
    params.adjustments.maghrib = adjustments.maghrib || 0;
    params.adjustments.isha = adjustments.isha || 0;
  }

  const pt = new adhan.PrayerTimes(coords, date, params);
  return pt;
}

/**
 * Returns comprehensive prayer times for today, next prayer, countdown, and progress
 */
export function getPrayerInfo(now = new Date(), coordinates, options = {}) {
  const todayTimes = calculatePrayerTimes(now, coordinates, options);

  // Also calculate tomorrow's Fajr for Isha->Fajr countdown and midnight calculation
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = calculatePrayerTimes(tomorrow, coordinates, options);

  // Yesterday's Isha for Fajr countdown before Fajr
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayTimes = calculatePrayerTimes(yesterday, coordinates, options);

  const prayers = [
    { id: 'fajr', name: 'Fajr', arabicName: 'الفجر', time: todayTimes.fajr, icon: 'Sunrise' },
    { id: 'sunrise', name: 'Sunrise', arabicName: 'الشروق', time: todayTimes.sunrise, icon: 'Sun' },
    { id: 'dhuhr', name: 'Dhuhr', arabicName: 'الظهر', time: todayTimes.dhuhr, icon: 'SunMedium' },
    { id: 'asr', name: 'Asr', arabicName: 'العصر', time: todayTimes.asr, icon: 'CloudSun' },
    { id: 'maghrib', name: 'Maghrib', arabicName: 'المغرب', time: todayTimes.maghrib, icon: 'Sunset' },
    { id: 'isha', name: 'Isha', arabicName: 'العشاء', time: todayTimes.isha, icon: 'Moon' }
  ];

  // Midnight (halfway between sunset and tomorrow's sunrise)
  // Islamic Midnight is halfway between Maghrib and tomorrow's Fajr
  const nightDuration = tomorrowTimes.fajr.getTime() - todayTimes.maghrib.getTime();
  const midnightTime = new Date(todayTimes.maghrib.getTime() + nightDuration / 2);
  const lastThirdNightTime = new Date(todayTimes.maghrib.getTime() + (nightDuration * 2) / 3);

  // Determine current & next prayer
  const currentTime = now.getTime();
  let currentPrayer = null;
  let nextPrayer = null;
  let prevPrayerTime = null;
  let nextPrayerTime = null;

  if (currentTime < todayTimes.fajr.getTime()) {
    currentPrayer = 'isha'; // Yesterday's Isha period
    nextPrayer = 'fajr';
    prevPrayerTime = yesterdayTimes.isha;
    nextPrayerTime = todayTimes.fajr;
  } else if (currentTime < todayTimes.sunrise.getTime()) {
    currentPrayer = 'fajr';
    nextPrayer = 'sunrise';
    prevPrayerTime = todayTimes.fajr;
    nextPrayerTime = todayTimes.sunrise;
  } else if (currentTime < todayTimes.dhuhr.getTime()) {
    currentPrayer = 'sunrise';
    nextPrayer = 'dhuhr';
    prevPrayerTime = todayTimes.sunrise;
    nextPrayerTime = todayTimes.dhuhr;
  } else if (currentTime < todayTimes.asr.getTime()) {
    currentPrayer = 'dhuhr';
    nextPrayer = 'asr';
    prevPrayerTime = todayTimes.dhuhr;
    nextPrayerTime = todayTimes.asr;
  } else if (currentTime < todayTimes.maghrib.getTime()) {
    currentPrayer = 'asr';
    nextPrayer = 'maghrib';
    prevPrayerTime = todayTimes.asr;
    nextPrayerTime = todayTimes.maghrib;
  } else if (currentTime < todayTimes.isha.getTime()) {
    currentPrayer = 'maghrib';
    nextPrayer = 'isha';
    prevPrayerTime = todayTimes.maghrib;
    nextPrayerTime = todayTimes.isha;
  } else {
    currentPrayer = 'isha';
    nextPrayer = 'fajr';
    prevPrayerTime = todayTimes.isha;
    nextPrayerTime = tomorrowTimes.fajr;
  }

  // Calculate elapsed & remaining
  const totalWindow = nextPrayerTime.getTime() - prevPrayerTime.getTime();
  const elapsed = Math.max(0, currentTime - prevPrayerTime.getTime());
  const remaining = Math.max(0, nextPrayerTime.getTime() - currentTime);
  const progressPercent = Math.min(100, Math.max(0, (elapsed / totalWindow) * 100));

  const nextPrayerObj = prayers.find(p => p.id === nextPrayer) || {
    id: 'fajr',
    name: 'Fajr',
    arabicName: 'الفجر',
    time: tomorrowTimes.fajr
  };

  const currentPrayerObj = prayers.find(p => p.id === currentPrayer) || prayers[0];

  return {
    prayers,
    midnightTime,
    lastThirdNightTime,
    currentPrayer: currentPrayerObj,
    nextPrayer: {
      ...nextPrayerObj,
      time: nextPrayerTime
    },
    previousPrayerTime: prevPrayerTime,
    timeRemainingMs: remaining,
    progressPercent,
    rawTimes: todayTimes,
    tomorrowTimes
  };
}

/**
 * Format duration remaining in HH:MM:SS
 */
export function formatDuration(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = num => String(num).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Convert Latin digits to Eastern Arabic numerals (٠-٩)
 */
export function toArabicDigits(strOrNum) {
  if (strOrNum === null || strOrNum === undefined) return '';
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(strOrNum).replace(/[0-9]/g, (d) => arabicDigits[Number(d)]);
}

/**
 * Format time in 12h or 24h, supporting English (AM/PM) and Arabic (ص/م & Arabic numerals)
 */
export function formatPrayerTime(date, is24Hour = false, language = 'en') {
  if (!date || isNaN(date.getTime())) return '--:--';
  const isArabic = language === 'ar';

  if (isArabic) {
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    if (is24Hour) {
      const hStr = String(hours).padStart(2, '0');
      return `${toArabicDigits(hStr)}:${toArabicDigits(minutes)}`;
    } else {
      const period = hours >= 12 ? 'م' : 'ص';
      hours = hours % 12 || 12;
      return `${toArabicDigits(hours)}:${toArabicDigits(minutes)} ${period}`;
    }
  }

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: !is24Hour
  });
}

/**
 * Calculate Great Circle Qibla direction and distance to Mecca
 */
export function getQiblaInfo(coordinates) {
  const coords = new adhan.Coordinates(coordinates.lat, coordinates.lng);
  const bearing = adhan.Qibla(coords);

  // Mecca coordinates
  const meccaLat = 21.4225;
  const meccaLng = 39.8262;

  // Haversine formula for distance
  const R = 6371; // Earth radius in km
  const dLat = ((meccaLat - coordinates.lat) * Math.PI) / 180;
  const dLng = ((meccaLng - coordinates.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coordinates.lat * Math.PI) / 180) *
      Math.cos((meccaLat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);
  const distanceMiles = Math.round(distanceKm * 0.621371);

  // Compass cardinal direction
  const cardinals = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(bearing / 22.5) % 16;
  const cardinal = cardinals[index];

  return {
    bearing: Math.round(bearing * 10) / 10,
    cardinal,
    distanceKm,
    distanceMiles
  };
}

/**
 * Returns formatted Hijri date with manual day offset
 */
export function getHijriDate(date = new Date(), offsetDays = 0) {
  const adjusted = new Date(date);
  if (offsetDays !== 0) {
    adjusted.setDate(adjusted.getDate() + offsetDays);
  }

  try {
    const enFormatter = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const arFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const arShortFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long'
    });

    const dayNumFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric' });
    const hijriDayNumber = parseInt(dayNumFormatter.format(adjusted), 10) || 1;

    return {
      formattedEn: enFormatter.format(adjusted),
      formattedAr: arFormatter.format(adjusted),
      shortAr: arShortFormatter.format(adjusted),
      hijriDay: hijriDayNumber,
      isWhiteDay: [13, 14, 15].includes(hijriDayNumber),
      isFriday: adjusted.getDay() === 5,
      isMondayOrThursday: adjusted.getDay() === 1 || adjusted.getDay() === 4
    };
  } catch {
    // Fallback if locale unsupported
    return {
      formattedEn: 'Hijri Calendar',
      formattedAr: 'التقويم الهجري',
      hijriDay: 1,
      isWhiteDay: false,
      isFriday: adjusted.getDay() === 5,
      isMondayOrThursday: adjusted.getDay() === 1 || adjusted.getDay() === 4
    };
  }
}

/**
 * Generates prayer timetable for an entire month
 */
export function getMonthlySchedule(year, monthIndex, coordinates, options = {}) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const schedule = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const times = calculatePrayerTimes(date, coordinates, options);
    const hijri = getHijriDate(date, options.hijriOffset || 0);

    schedule.push({
      day,
      date,
      hijri,
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      fajr: times.fajr,
      sunrise: times.sunrise,
      dhuhr: times.dhuhr,
      asr: times.asr,
      maghrib: times.maghrib,
      isha: times.isha
    });
  }

  return schedule;
}
