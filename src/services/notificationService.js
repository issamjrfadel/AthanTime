import { audioService } from './audioService';
import { formatPrayerTime, toArabicDigits } from './prayerService';
import { formatArabicMinutes } from './i18n';

class NotificationService {
  constructor() {
    this.firedEvents = new Set(); // tracks 'fajr-adhan-2026-10-03', 'fajr-pre-2026-10-03'
    this.lastCheckedMinute = -1;
    this.lastTrayKey = '';
  }

  showDesktopNotification(title, body) {
    if (window.electronAPI?.showNotification) {
      window.electronAPI.showNotification({ title, body });
      return;
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/icon.png'
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(title, {
            body,
            icon: '/icon.png'
          });
        }
      });
    }
  }

  requestPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  /**
   * Main tick called every second by App to verify prayer triggers and update tray
   */
  checkPrayerAlerts(prayerInfo, settings) {
    if (!prayerInfo || !prayerInfo.prayers) return;

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const nowTime = now.getTime();

    const lang = settings.app?.language === 'ar' ? 'ar' : 'en';
    const isAr = lang === 'ar';
    const pName = (p) => (isAr ? p.arabicName : p.name);
    const num = (n) => (isAr ? toArabicDigits(n) : n);

    // 1. Update Electron Tray Tooltip & Menu (only when minute/prayer changes)
    if (window.electronAPI?.updateTray && prayerInfo.nextPrayer) {
      const remainingMinutes = Math.max(0, Math.round(prayerInfo.timeRemainingMs / 60000));
      const hours = Math.floor(remainingMinutes / 60);
      const mins = remainingMinutes % 60;
      const timeLeftStr = isAr
        ? (hours > 0 ? `${num(hours)} س ${num(mins)} د` : `${num(mins)} د`)
        : (hours > 0 ? `${hours}h ${mins}m` : `${mins}m`);

      const trayKey = `${todayStr}-${prayerInfo.nextPrayer.id}-${timeLeftStr}-${lang}-${prayerInfo.currentPrayer?.name || ''}`;
      if (this.lastTrayKey !== trayKey) {
        this.lastTrayKey = trayKey;
        window.electronAPI.updateTray({
          nextPrayerName: pName(prayerInfo.nextPrayer),
          timeLeftStr,
          currentPrayerName: (isAr ? prayerInfo.currentPrayer?.arabicName : prayerInfo.currentPrayer?.name) || (isAr ? 'الفجر' : 'Fajr'),
          language: lang,
          prayers: prayerInfo.prayers.map(p => ({
            name: pName(p),
            timeStr: formatPrayerTime(p.time, settings.app.is24Hour, lang)
          }))
        });
      }
    }

    // 2. Check each prayer for Pre-Adhan, Exact Adhan, and Iqamah
    prayerInfo.prayers.forEach(prayer => {
      if (!prayer.time) return;
      const prayerTime = prayer.time.getTime();
      const diffMs = prayerTime - nowTime;
      const diffSeconds = Math.round(diffMs / 1000);

      // --- Pre-Adhan Reminder ---
      const preMins = settings.reminders?.preAdhanMinutes || 0;
      if (preMins > 0) {
        const preKey = `${todayStr}-${prayer.id}-pre-${preMins}`;
        // Trigger within a 15-second window around preMins before prayer
        const targetDiffSeconds = preMins * 60;
        if (Math.abs(diffSeconds - targetDiffSeconds) <= 15 && !this.firedEvents.has(preKey)) {
          this.firedEvents.add(preKey);
          const isSunrise = prayer.id === 'sunrise';
          this.showDesktopNotification(
            isAr
              ? `قريباً: ${isSunrise ? prayer.arabicName : `صلاة ${prayer.arabicName}`} بعد ${formatArabicMinutes(preMins)}`
              : `Upcoming: ${prayer.name} in ${preMins} minutes`,
            isAr
              ? `يدخل وقت ${isSunrise ? prayer.arabicName : `صلاة ${prayer.arabicName}`} عند الساعة ${formatPrayerTime(prayer.time, settings.app.is24Hour, lang)}.`
              : `Time for ${prayer.name} (${prayer.arabicName}) will enter at ${formatPrayerTime(prayer.time, settings.app.is24Hour)}.`
          );
          audioService.playSoftBeep(settings.audio.volume);
        }
      }

      // --- Exact Adhan Time ---
      const adhanKey = `${todayStr}-${prayer.id}-adhan`;
      // Trigger within 15 seconds of exact prayer time
      if (diffSeconds >= -15 && diffSeconds <= 5 && !this.firedEvents.has(adhanKey)) {
        this.firedEvents.add(adhanKey);

        const mode = settings.audio?.perPrayer?.[prayer.id] || 'full';
        const isSunrise = prayer.id === 'sunrise';
        this.showDesktopNotification(
          isAr
            ? (isSunrise ? `حان وقت ${prayer.arabicName}` : `حان وقت صلاة ${prayer.arabicName}`)
            : `Prayer Time: ${prayer.name} (${prayer.arabicName})`,
          isAr
            ? `حان الآن وقت ${isSunrise ? prayer.arabicName : `صلاة ${prayer.arabicName}`} في ${settings.location.name}.`
            : `It is now time for ${prayer.name} prayer in ${settings.location.name}.`
        );

        if (mode !== 'silent' && mode !== 'off') {
          audioService.playAdhan(prayer.id, settings.audio);
        }
      }

      // --- Iqamah Reminder ---
      const iqamahMins = settings.reminders?.iqamahMinutes || 0;
      if (iqamahMins > 0 && prayer.id !== 'sunrise') {
        const iqamahKey = `${todayStr}-${prayer.id}-iqamah-${iqamahMins}`;
        const targetIqamahDiff = -(iqamahMins * 60);
        if (Math.abs(diffSeconds - targetIqamahDiff) <= 15 && !this.firedEvents.has(iqamahKey)) {
          this.firedEvents.add(iqamahKey);
          this.showDesktopNotification(
            isAr ? `إقامة صلاة ${prayer.arabicName}` : `Iqamah: ${prayer.name}`,
            isAr
              ? `مضت ${formatArabicMinutes(iqamahMins)} على أذان ${prayer.arabicName} — حان وقت إقامة الصلاة.`
              : `${iqamahMins} minutes have elapsed since ${prayer.name} Adhan. Congregation prayer time.`
          );
          audioService.playSoftBeep(settings.audio.volume);
        }
      }
    });

    // Cleanup old events at midnight
    if (this.firedEvents.size > 50) {
      for (const k of this.firedEvents) {
        if (!k.startsWith(todayStr)) {
          this.firedEvents.delete(k);
        }
      }
    }
  }
}

export const notificationService = new NotificationService();
