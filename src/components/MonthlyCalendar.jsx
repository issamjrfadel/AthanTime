import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Download, Printer, Calendar as CalendarIcon } from 'lucide-react';
import { getMonthlySchedule, formatPrayerTime, toArabicDigits } from '../services/prayerService';
import { CALCULATION_METHODS } from '../services/citiesDatabase';
import { t } from '../services/i18n';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_NAMES_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

const WEEKDAYS_AR = {
  Sunday: 'الأحد',
  Monday: 'الإثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
  Friday: 'الجمعة',
  Saturday: 'السبت',
  Sun: 'أحد',
  Mon: 'إثنين',
  Tue: 'ثلاثاء',
  Wed: 'أربعاء',
  Thu: 'خميس',
  Fri: 'جمعة',
  Sat: 'سبت'
};

export default function MonthlyCalendar({ coordinates, settings, language = 'en' }) {
  const isArabic = language === 'ar';
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  const monthNames = isArabic ? MONTH_NAMES_AR : MONTH_NAMES_EN;
  const methodObj = CALCULATION_METHODS.find((m) => m.id === settings.method);
  const methodLabel = methodObj
    ? (isArabic ? (methodObj.nameAr || methodObj.name) : methodObj.name)
    : settings.method;

  const schedule = useMemo(() => {
    return getMonthlySchedule(selectedYear, selectedMonth, coordinates, {
      method: settings.method,
      madhab: settings.madhab,
      highLatRule: settings.highLatRule,
      adjustments: settings.adjustments,
      hijriOffset: settings.app?.hijriOffset || 0
    });
  }, [selectedYear, selectedMonth, coordinates, settings]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const exportCSV = () => {
    const headers = ['Day', 'Weekday', 'Hijri Date', 'Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const rows = schedule.map((row) => [
      row.day,
      row.dayName,
      `"${row.hijri.formattedEn}"`,
      formatPrayerTime(row.fajr, settings.app.is24Hour),
      formatPrayerTime(row.sunrise, settings.app.is24Hour),
      formatPrayerTime(row.dhuhr, settings.app.is24Hour),
      formatPrayerTime(row.asr, settings.app.is24Hour),
      formatPrayerTime(row.maghrib, settings.app.is24Hour),
      formatPrayerTime(row.isha, settings.app.is24Hour)
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [`AthanTime - ${settings.location.name} - ${monthNames[selectedMonth]} ${selectedYear}`, '']
        .concat([headers.join(',')])
        .concat(rows.map((e) => e.join(',')))
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `PrayerTimes_${settings.location.name.replace(/\s+/g, '_')}_${monthNames[selectedMonth]}_${selectedYear}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-900/80 border border-emerald-700/50 flex items-center justify-center text-amber-300">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>{monthNames[selectedMonth]} {isArabic ? toArabicDigits(selectedYear) : selectedYear}</span>
            </h2>
            <p className="text-xs text-emerald-300/80">
              {t('timetableFor', language)} {settings.location.name} • {methodLabel}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-emerald-900/60 rounded-xl border border-emerald-700/40 p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-emerald-800/80 text-emerald-200 transition cursor-pointer"
              title={isArabic ? 'الشهر السابق' : 'Previous Month'}
            >
              {isArabic ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <span className="px-3 text-xs font-semibold text-emerald-100">
              {isArabic ? monthNames[selectedMonth] : monthNames[selectedMonth].slice(0, 3)}{' '}
              {isArabic ? toArabicDigits(selectedYear) : selectedYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-emerald-800/80 text-emerald-200 transition cursor-pointer"
              title={isArabic ? 'الشهر التالي' : 'Next Month'}
            >
              {isArabic ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-700/40 text-xs font-medium text-emerald-200 hover:text-white transition cursor-pointer"
            title={isArabic ? 'تصدير الجدول بصيغة CSV' : 'Export as CSV spreadsheet'}
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">{t('exportCsv', language)}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-700/40 text-xs font-medium text-emerald-200 hover:text-white transition cursor-pointer"
            title={isArabic ? 'طباعة الجدول الشهري' : 'Print Schedule'}
          >
            <Printer className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden md:inline">{t('printSchedule', language)}</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 px-2 text-[11px] text-emerald-300/80">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-300/50"></span>
          <span>{t('todayLegend', language)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
          <span>{t('fridayLegend', language)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
          <span>{t('whiteDaysLegend', language)}</span>
        </div>
      </div>

      {/* Timetable Table */}
      <div className="overflow-x-auto rounded-2xl border border-emerald-800/40 bg-emerald-950/40 shadow-xl">
        <table className={`w-full ${isArabic ? 'text-right' : 'text-left'} text-xs text-emerald-200`}>
          <thead className="bg-emerald-900/60 border-b border-emerald-800/40 text-[11px] uppercase font-bold text-emerald-300 tracking-wider">
            <tr>
              <th className="py-3 px-4">{t('dateCol', language)}</th>
              <th className="py-3 px-3">{t('hijriCol', language)}</th>
              <th className="py-3 px-3 text-center">{t('fajr', language)}</th>
              <th className="py-3 px-3 text-center">{t('sunrise', language)}</th>
              <th className="py-3 px-3 text-center">{t('dhuhr', language)}</th>
              <th className="py-3 px-3 text-center">{t('asr', language)}</th>
              <th className="py-3 px-3 text-center">{t('maghrib', language)}</th>
              <th className="py-3 px-3 text-center">{t('isha', language)}</th>
            </tr>
          </thead>
          <tbody className={`divide-y divide-emerald-800/20 ${isArabic ? 'font-arabic' : 'font-mono'}`}>
            {schedule.map((row) => {
              const current = isToday(row.date);
              const isFriday = row.hijri.isFriday;
              const isWhiteDay = row.hijri.isWhiteDay;

              return (
                <tr
                  key={row.day}
                  className={`transition ${
                    current
                      ? 'bg-emerald-700/40 font-bold text-white ring-1 ring-emerald-400/50'
                      : isFriday
                      ? 'bg-amber-950/20 hover:bg-emerald-900/30'
                      : 'hover:bg-emerald-900/30'
                  }`}
                >
                  <td className={`py-2.5 px-4 ${isArabic ? 'font-arabic' : 'font-sans'} font-semibold whitespace-nowrap`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-5 text-center ${current ? 'text-amber-300' : ''}`}>
                        {isArabic ? toArabicDigits(row.day) : row.day}
                      </span>
                      <span className="text-[11px] text-emerald-400 font-normal">
                        {isArabic ? (WEEKDAYS_AR[row.dayName] || row.dayName) : row.dayName}
                      </span>
                    </div>
                  </td>
                  <td className={`py-2.5 px-3 ${isArabic ? 'font-arabic' : 'font-sans'} text-[11px] text-emerald-300/80 whitespace-nowrap`}>
                    <span className={isWhiteDay ? 'text-teal-300 font-semibold' : ''}>
                      {isArabic ? row.hijri.shortAr : row.hijri.formattedEn.split(',')[0]}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {formatPrayerTime(row.fajr, settings.app.is24Hour, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap text-emerald-400/80">
                    {formatPrayerTime(row.sunrise, settings.app.is24Hour, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {formatPrayerTime(row.dhuhr, settings.app.is24Hour, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {formatPrayerTime(row.asr, settings.app.is24Hour, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {formatPrayerTime(row.maghrib, settings.app.is24Hour, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {formatPrayerTime(row.isha, settings.app.is24Hour, language)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
