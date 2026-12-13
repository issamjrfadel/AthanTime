import React, { useState } from 'react';
import { Download, RefreshCw, Sparkles, X, ExternalLink, FileText } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function UpdateBanner({
  updateState,
  onInstallUpdate,
  onDownloadUpdate,
  onOpenChangelog,
  onOpenExternal,
  language = 'en'
}) {
  const [dismissedVersion, setDismissedVersion] = useState(null);
  const [showNotes, setShowNotes] = useState(false);

  if (!updateState) return null;
  const { status, availableVersion, progress, releaseNotes = [], canAutoUpdate, releaseUrl } = updateState;

  // Only show banner for actionable or active states
  if (status !== 'downloading' && status !== 'downloaded' && status !== 'available') {
    return null;
  }

  // Respect dismiss for this version (except when actively downloading)
  if (status !== 'downloading' && dismissedVersion && dismissedVersion === `${status}:${availableVersion}`) {
    return null;
  }

  const isArabic = language === 'ar';
  const pct = Math.min(100, Math.max(0, Math.round(progress?.percent || 0)));

  return (
    <div className="bg-gradient-to-r from-amber-500/15 via-emerald-900/90 to-amber-500/15 border-b border-amber-400/30 px-4 py-2.5 text-emerald-50 shadow-md animate-fade-in">
      <div className="max-w-7xl mx-auto flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Icon & Message */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              {status === 'downloading' ? (
                <Download className="w-4 h-4 text-amber-300 animate-bounce" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-300" />
              )}
            </div>

            <div className="min-w-0">
              {status === 'downloading' && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-amber-200">
                    {isArabic
                      ? `جاري تنزيل التحديث v${availableVersion}...`
                      : `Downloading AthanTime v${availableVersion}...`}
                  </span>
                  <span className="text-emerald-300/90 font-mono">
                    {pct}%
                    {progress?.total > 0
                      ? ` (${formatBytes(progress.transferred)} / ${formatBytes(progress.total)})`
                      : ''}
                  </span>
                </div>
              )}

              {status === 'downloaded' && (
                <div className="text-xs">
                  <span className="font-bold text-amber-200">
                    {isArabic
                      ? `الإصدار الجديد v${availableVersion} جاهز للتثبيت`
                      : `AthanTime v${availableVersion} is ready to install`}
                  </span>
                  <span className="text-emerald-200/80 hidden sm:inline">
                    {isArabic
                      ? ' — أعد تشغيل التطبيق لتطبيق التحديث.'
                      : ' — Restart the app to apply the latest improvements.'}
                  </span>
                </div>
              )}

              {status === 'available' && (
                <div className="text-xs">
                  <span className="font-bold text-amber-200">
                    {isArabic
                      ? `يتوفر إصدار جديد v${availableVersion}`
                      : `AthanTime v${availableVersion} is available`}
                  </span>
                  {!canAutoUpdate && (
                    <span className="text-emerald-200/80 hidden sm:inline">
                      {isArabic
                        ? ' — متاح للتحميل من GitHub Releases.'
                        : ' — Download the latest release from GitHub.'}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {releaseNotes.length > 0 && status !== 'downloading' && (
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700/60 text-[11px] font-semibold text-emerald-100 transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {showNotes
                    ? isArabic ? 'إخفاء التغييرات' : 'Hide Notes'
                    : isArabic ? 'ما الجديد؟' : "What's New"}
                </span>
              </button>
            )}

            {releaseNotes.length === 0 && status !== 'downloading' && (
              <button
                type="button"
                onClick={onOpenChangelog}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700/60 text-[11px] font-semibold text-emerald-100 transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>{isArabic ? 'التفاصيل' : 'Details'}</span>
              </button>
            )}

            {status === 'downloaded' && (
              <button
                type="button"
                onClick={onInstallUpdate}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold shadow transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isArabic ? 'إعادة التشغيل والتحديث' : 'Restart to Update'}</span>
              </button>
            )}

            {status === 'available' && canAutoUpdate && (
              <button
                type="button"
                onClick={onDownloadUpdate}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold shadow transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isArabic ? 'تنزيل التحديث' : 'Download Update'}</span>
              </button>
            )}

            {status === 'available' && !canAutoUpdate && (
              <button
                type="button"
                onClick={() => onOpenExternal(releaseUrl)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold shadow transition cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isArabic ? 'تحميل من GitHub' : 'Download from GitHub'}</span>
              </button>
            )}

            {status !== 'downloading' && (
              <button
                type="button"
                onClick={() => setDismissedVersion(`${status}:${availableVersion}`)}
                className="p-1 rounded-lg hover:bg-emerald-800/70 text-emerald-300 hover:text-white transition cursor-pointer"
                title={isArabic ? 'لاحقاً' : 'Dismiss for now'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Download Progress Bar */}
        {status === 'downloading' && (
          <div className="w-full h-1.5 rounded-full bg-emerald-950/90 overflow-hidden border border-emerald-800/60">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        {/* Expandable Release Notes Preview */}
        {showNotes && releaseNotes.length > 0 && (
          <div className="mt-1 p-3 rounded-xl bg-emerald-950/80 border border-emerald-800/60 text-xs text-emerald-100 space-y-1.5">
            <div className="font-bold text-amber-300 text-[11px] uppercase tracking-wider">
              {isArabic ? `التغييرات في الإصدار v${availableVersion}` : `Release Notes — v${availableVersion}`}
            </div>
            <ul className="space-y-1 list-disc list-inside text-emerald-200/90">
              {releaseNotes.slice(0, 6).map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
