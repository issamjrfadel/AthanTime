import React, { useState, useEffect } from 'react';
import { Minus, Square, Copy, X, MapPin, Volume2, VolumeX, Globe } from 'lucide-react';
import { audioService } from '../services/audioService';

export default function Titlebar({
  settings,
  onOpenSettings,
  onOpenUpdates,
  appVersion,
  updateState,
  language = 'en',
  onToggleLanguage
}) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const isElectron = Boolean(window.electronAPI);

  useEffect(() => {
    if (window.electronAPI?.onMaximizedChange) {
      const cleanup = window.electronAPI.onMaximizedChange((max) => setIsMaximized(max));
      return cleanup;
    }
  }, []);

  const handleMinimize = () => {
    if (window.electronAPI?.minimize) {
      window.electronAPI.minimize();
    }
  };

  const handleMaximize = () => {
    if (window.electronAPI?.maximize) {
      window.electronAPI.maximize();
      setIsMaximized(!isMaximized);
    }
  };

  const handleClose = () => {
    if (window.electronAPI?.close) {
      window.electronAPI.close();
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
    } else {
      audioService.stopAdhan();
      setIsMuted(true);
    }
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (e.target && (e.target.closest('.no-drag') || e.target.closest('button'))) return;

    let startX = e.screenX;
    let startY = e.screenY;

    const onMouseMove = (moveEvent) => {
      const dx = moveEvent.screenX - startX;
      const dy = moveEvent.screenY - startY;
      if (dx !== 0 || dy !== 0) {
        startX = moveEvent.screenX;
        startY = moveEvent.screenY;
        if (window.electronAPI?.moveWindowBy) {
          window.electronAPI.moveWindowBy(dx, dy);
        }
      }
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleDoubleClick = (e) => {
    if (e.target && (e.target.closest('.no-drag') || e.target.closest('button'))) return;
    handleMaximize();
  };

  return (
    <header
      style={{ WebkitAppRegion: 'drag' }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className="titlebar app-drag-region select-none flex items-center justify-between px-4 py-2 bg-emerald-950/80 backdrop-blur-md border-b border-emerald-800/40 text-emerald-100 z-50 cursor-default"
    >
      {/* Left: App Logo, Title & Version Badge */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2.5 pointer-events-none">
          <img
            src="./icon.png"
            alt="AthanTime"
            className="w-7 h-7 rounded-lg shadow-md shadow-emerald-950/60 ring-1 ring-amber-400/25 object-cover"
          />
          <div className="flex items-baseline gap-2">
            {language === 'ar' ? (
              <>
                <span className="font-bold text-sm text-amber-200 font-arabic">وقت الأذان</span>
                <span className="text-[11px] text-emerald-400/80 hidden sm:inline tracking-wide">AthanTime</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-sm tracking-wide text-amber-200">ATHANTIME</span>
                <span className="text-[11px] text-emerald-400/80 hidden sm:inline font-arabic">وقت الأذان</span>
              </>
            )}
          </div>
        </div>

        {appVersion && (
          <button
            type="button"
            onClick={onOpenUpdates}
            style={{ WebkitAppRegion: 'no-drag' }}
            className={`no-drag flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
              updateState?.status === 'downloaded' || updateState?.status === 'available'
                ? 'bg-amber-400/20 border-amber-400/60 text-amber-200 hover:bg-amber-400/30'
                : 'bg-emerald-900/60 border-emerald-700/50 text-emerald-300 hover:text-white hover:bg-emerald-800/70'
            }`}
            title={
              updateState?.status === 'downloaded'
                ? language === 'ar'
                  ? `التحديث v${updateState.availableVersion} جاهز للتثبيت`
                  : `Update v${updateState.availableVersion} ready — click to install`
                : language === 'ar'
                  ? `الإصدار الحالي v${appVersion} — انقر لعرض التحديثات وسجل التغييرات`
                  : `Current version v${appVersion} — click for Updates & Changelog`
            }
          >
            {(updateState?.status === 'downloaded' || updateState?.status === 'available') && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
            <span className="font-mono">v{appVersion}</span>
            {updateState?.status === 'downloaded' && (
              <span className="hidden md:inline text-amber-300">
                {language === 'ar' ? '• تحديث جاهز' : '• Update Ready'}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Center Draggable Spacer */}
      <div className="flex-1 h-full min-w-4 pointer-events-none" />

      {/* Center: Current Location Chip (Clickable, No-Drag) */}
      <div
        onClick={onOpenSettings}
        style={{ WebkitAppRegion: 'no-drag' }}
        className="no-drag flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-700/50 cursor-pointer transition text-xs text-emerald-200 hover:text-white"
        title={language === 'ar' ? 'انقر لتغيير الموقع أو طريقة حساب المواقيت' : 'Click to change location or prayer calculation method'}
      >
        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 pointer-events-none" />
        <span className="font-medium truncate max-w-[100px] sm:max-w-[160px] md:max-w-[240px] pointer-events-none">
          {settings.location.name}
          {settings.location.country ? `, ${settings.location.country}` : ''}
        </span>
      </div>

      {/* Right Draggable Spacer */}
      <div className="flex-1 h-full min-w-4 pointer-events-none" />

      {/* Right: Language, Mute toggle & Desktop Window Controls (Clickable, No-Drag) */}
      <div style={{ WebkitAppRegion: 'no-drag' }} className="flex items-center gap-1.5 no-drag">
        {onToggleLanguage && (
          <button
            onClick={onToggleLanguage}
            title={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-700/50 text-xs font-semibold text-emerald-200 hover:text-amber-300 transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400 pointer-events-none" />
            <span className="pointer-events-none">{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
        )}

        <button
          onClick={toggleMute}
          title={isMuted ? (language === 'ar' ? 'الصوت مكتوم (انقر لإلغاء الكتم)' : 'Muted (Click to unmute)') : (language === 'ar' ? 'الصوت مفعّل (انقر للكتم)' : 'Audio active (Click to mute)')}
          className="p-1.5 rounded hover:bg-emerald-800/60 text-emerald-300 hover:text-amber-300 transition me-1 cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400 pointer-events-none" /> : <Volume2 className="w-4 h-4 pointer-events-none" />}
        </button>

        {isElectron && (
          <div className="flex items-center space-x-1">
            <button
              onClick={handleMinimize}
              className="p-1.5 rounded hover:bg-emerald-800/60 text-emerald-300 hover:text-white transition cursor-pointer"
              title={language === 'ar' ? 'تصغير' : 'Minimize'}
            >
              <Minus className="w-3.5 h-3.5 pointer-events-none" />
            </button>
            <button
              onClick={handleMaximize}
              className="p-1.5 rounded hover:bg-emerald-800/60 text-emerald-300 hover:text-white transition cursor-pointer"
              title={isMaximized ? (language === 'ar' ? 'استعادة' : 'Restore') : (language === 'ar' ? 'تكبير' : 'Maximize')}
            >
              {isMaximized ? <Copy className="w-3.5 h-3.5 pointer-events-none" /> : <Square className="w-3.5 h-3.5 pointer-events-none" />}
            </button>
            <button
              onClick={handleClose}
              className="p-1.5 rounded hover:bg-red-600 text-emerald-300 hover:text-white transition cursor-pointer"
              title={language === 'ar' ? 'إغلاق (التصغير إلى شريط المهام)' : 'Close (Minimizes to tray if configured)'}
            >
              <X className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
