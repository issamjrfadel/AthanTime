import React, { useState, useEffect, useMemo, useRef } from 'react';
import Titlebar from './components/Titlebar';
import Navigation from './components/Navigation';
import CountdownHero from './components/CountdownHero';
import PrayerList from './components/PrayerList';
import ActiveAdhanBanner from './components/ActiveAdhanBanner';
import MonthlyCalendar from './components/MonthlyCalendar';
import QiblaCompass from './components/QiblaCompass';
import DhikrCounter from './components/DhikrCounter';
import PostAdhanDua from './components/PostAdhanDua';
import SettingsModal from './components/SettingsModal';
import HadithOfTheDay from './components/HadithOfTheDay';
import UpdateBanner from './components/UpdateBanner';

import { loadSettings, saveSettings } from './services/storageService';
import { getPrayerInfo, getHijriDate, formatPrayerTime } from './services/prayerService';
import { notificationService } from './services/notificationService';
import { audioService } from './services/audioService';
import { detectLocationByIP } from './services/geolocationService';

export default function App() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState('location');
  const [settingsHighlightAddress, setSettingsHighlightAddress] = useState(false);
  const [audioState, setAudioState] = useState({
    isPlaying: audioService.isPlaying,
    prayerId: audioService.activePrayerId,
    reciterName: audioService.activeReciterName
  });
  const [appVersion, setAppVersion] = useState(
    typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.1.0'
  );
  const [updateState, setUpdateState] = useState(null);

  const handleOpenSettings = (tab = 'location', options = {}) => {
    setSettingsInitialTab(tab);
    setSettingsHighlightAddress(Boolean(options?.highlightAddress));
    setIsSettingsOpen(true);
  };

  const latestSettingsRef = useRef(settings);
  const latestPrayerInfoRef = useRef(null);
  useEffect(() => {
    latestSettingsRef.current = settings;
    saveSettings(settings);
    document.documentElement.dataset.fontSize = settings?.app?.fontSize || 'normal';
    document.documentElement.lang = settings?.app?.language === 'ar' ? 'ar' : 'en';
    if (window.electronAPI?.setMuteOtherAudio) {
      window.electronAPI.setMuteOtherAudio(Boolean(settings?.audio?.muteOtherAudio));
    }
    if (window.electronAPI?.setAutoUpdate) {
      window.electronAPI.setAutoUpdate(settings?.app?.autoUpdate ?? true);
    }
  }, [settings]);

  // Subscribe to Electron auto-updater state & version info
  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.getAppVersion?.().then((v) => {
      if (v) setAppVersion(v);
    });
    window.electronAPI.getUpdateState?.().then((state) => {
      if (state) setUpdateState(state);
    });
    const unsubStatus = window.electronAPI.onUpdateStatus?.((state) => {
      setUpdateState(state);
    });
    const unsubOpenTab = window.electronAPI.onOpenUpdatesTab?.(() => {
      handleOpenSettings('updates');
    });
    return () => {
      if (typeof unsubStatus === 'function') unsubStatus();
      if (typeof unsubOpenTab === 'function') unsubOpenTab();
    };
  }, []);

  // Subscribe to audio changes & notify Electron tray/taskbar
  useEffect(() => {
    const unsub = audioService.subscribe((state) => {
      setAudioState(state);
      if (window.electronAPI?.sendAudioPlaybackState) {
        window.electronAPI.sendAudioPlaybackState({
          isPlaying: state.isPlaying,
          prayerId: state.prayerId,
          reciterName: state.reciterName,
          muteOtherAudio: Boolean(latestSettingsRef.current?.audio?.muteOtherAudio)
        });
      }
    });
    return unsub;
  }, []);

  // Listen to taskbar / tray stop-adhan action
  useEffect(() => {
    if (window.electronAPI?.onStopAdhan) {
      const unsub = window.electronAPI.onStopAdhan(() => {
        audioService.stopAdhan();
      });
      return unsub;
    }
  }, []);

  // Auto-detect location on first load if default is set
  useEffect(() => {
    if (settings.location.isAuto && settings.location.name === 'New York') {
      detectLocationByIP().then((loc) => {
        if (loc && loc.name !== 'New York') {
          setSettings((prev) => ({
            ...prev,
            location: loc,
            method: loc.method || prev.method
          }));
        }
      });
    }
  }, []);

  // Request notification permissions
  useEffect(() => {
    notificationService.requestPermission();
  }, []);

  // First-run "start at boot?" answer comes from the main process
  useEffect(() => {
    return window.electronAPI?.onAutostartChanged?.((enabled) => {
      setSettings((prev) => ({ ...prev, app: { ...prev.app, startOnBoot: Boolean(enabled) } }));
    });
  }, []);

  // Play startup audio (Bismillah) on application / machine launch if enabled
  useEffect(() => {
    if (settings.app?.playStartupAudio ?? true) {
      const timer = setTimeout(() => {
        audioService.playStartupAudio(settings.audio?.volume ?? 0.85);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  // Compute prayer info and Hijri date
  const prayerInfo = useMemo(() => {
    return getPrayerInfo(currentTime, settings.location, {
      method: settings.method,
      madhab: settings.madhab,
      highLatRule: settings.highLatRule,
      adjustments: settings.adjustments
    });
  }, [currentTime, settings.location, settings.method, settings.madhab, settings.highLatRule, settings.adjustments]);

  latestPrayerInfoRef.current = prayerInfo;

  const hijriInfo = useMemo(() => {
    return getHijriDate(currentTime, settings.app?.hijriOffset || 0);
  }, [currentTime, settings.app?.hijriOffset]);

  // Background clock & alert checker:
  // - Runs every 1000ms checking exact prayer alerts WITHOUT forcing React to re-render.
  // - Only updates currentTime state when a minute changes or on window focus/unhide.
  useEffect(() => {
    let lastMinute = new Date().getMinutes();

    const interval = setInterval(() => {
      const now = new Date();
      if (latestPrayerInfoRef.current && latestSettingsRef.current) {
        notificationService.checkPrayerAlerts(latestPrayerInfoRef.current, latestSettingsRef.current);
      }
      const curMinute = now.getMinutes();
      if (curMinute !== lastMinute) {
        lastMinute = curMinute;
        setCurrentTime(now);
      }
    }, 1000);

    const onFocusOrVisible = () => {
      if (!document.hidden) {
        lastMinute = new Date().getMinutes();
        setCurrentTime(new Date());
      }
    };

    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('focus', onFocusOrVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('focus', onFocusOrVisible);
    };
  }, []);

  // Quick sound mode updater
  const handleUpdateAudioMode = (prayerId, mode) => {
    setSettings((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        perPrayer: {
          ...prev.audio.perPrayer,
          [prayerId]: mode
        }
      }
    }));
  };

  const currentLanguage = settings.app?.language || 'en';
  const isArabic = currentLanguage === 'ar';

  const handleToggleLanguage = () => {
    const nextLang = currentLanguage === 'ar' ? 'en' : 'ar';
    setSettings((prev) => ({
      ...prev,
      app: {
        ...prev.app,
        language: nextLang
      }
    }));
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`flex flex-col h-screen w-screen overflow-hidden bg-emerald-950 ${
        isArabic ? 'font-arabic' : 'font-sans'
      } text-emerald-100 select-none`}
    >
      {/* 1. Desktop Custom Titlebar */}
      <Titlebar
        settings={settings}
        onOpenSettings={() => handleOpenSettings('location')}
        onOpenUpdates={() => handleOpenSettings('updates')}
        appVersion={appVersion}
        updateState={updateState}
        language={currentLanguage}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* 2. Top Navigation Tabs */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'settings') {
            handleOpenSettings('location');
          } else {
            setActiveTab(tab);
          }
        }}
        language={currentLanguage}
      />

      {/* 2.5 Auto-Update Notification Banner */}
      <UpdateBanner
        updateState={updateState}
        onInstallUpdate={() => window.electronAPI?.installUpdate?.()}
        onDownloadUpdate={() => window.electronAPI?.downloadUpdate?.()}
        onOpenChangelog={() => handleOpenSettings('updates')}
        language={currentLanguage}
      />

      {/* 3. Active Adhan Audio Alert Banner */}
      <ActiveAdhanBanner
        onOpenDua={() => setActiveTab('dhikr')}
        language={currentLanguage}
      />

      {/* 4. Main Scrollable Content Area */}
      <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-6 lg:p-8 max-w-7xl 2xl:max-w-[1600px] mx-auto w-full space-y-5 md:space-y-6 transition-all duration-150">
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <CountdownHero
              prayerInfo={prayerInfo}
              settings={settings}
              hijriInfo={hijriInfo}
              language={currentLanguage}
            />

            {(settings.app?.showHadith ?? true) && (
              <HadithOfTheDay
                language={currentLanguage}
                apiKey={settings.app?.sunnahApiKey}
              />
            )}

            <PrayerList
              prayerInfo={prayerInfo}
              settings={settings}
              onUpdateAudioMode={handleUpdateAudioMode}
              audioPlayingState={audioState}
              language={currentLanguage}
            />
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="animate-fade-in">
            <MonthlyCalendar
              coordinates={settings.location}
              settings={settings}
              language={currentLanguage}
            />
          </div>
        )}

        {activeTab === 'qibla' && (
          <div className="animate-fade-in">
            <QiblaCompass
              coordinates={settings.location}
              locationName={settings.location.name}
              location={settings.location}
              onOpenSettings={handleOpenSettings}
              language={currentLanguage}
            />
          </div>
        )}

        {activeTab === 'dhikr' && (
          <div className="animate-fade-in">
            <DhikrCounter
              language={currentLanguage}
            />
          </div>
        )}
      </main>

      {/* 5. Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          initialTab={settingsInitialTab}
          highlightAddress={settingsHighlightAddress}
          appVersion={appVersion}
          updateState={updateState}
          onCheckForUpdates={async () => {
            setUpdateState((prev) => ({ ...(prev || {}), status: 'checking', error: null }));
            const next = await window.electronAPI?.checkForUpdates?.();
            if (next) setUpdateState(next);
          }}
          onDownloadUpdate={() => window.electronAPI?.downloadUpdate?.()}
          onInstallUpdate={() => window.electronAPI?.installUpdate?.()}
          onSaveSettings={(newSettings) => setSettings(newSettings)}
          language={currentLanguage}
          onClose={() => {
            setIsSettingsOpen(false);
            setSettingsHighlightAddress(false);
          }}
        />
      )}
    </div>
  );
}
