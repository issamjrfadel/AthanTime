const { app, ipcMain, Notification, net } = require('electron');
const { autoUpdater } = require('electron-updater');

const GITHUB_OWNER = 'issamjrfadel';
const GITHUB_REPO = 'AthanTime';
const RELEASES_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000; // Check every 4 hours
const INITIAL_CHECK_DELAY_MS = 12 * 1000; // Wait 12s after startup

/**
 * Strip HTML tags and normalize GitHub release notes (HTML or Markdown) into clean bullet lines.
 */
function parseReleaseNotesToLines(raw) {
  if (!raw) return [];

  let text = '';
  if (typeof raw === 'string') {
    text = raw;
  } else if (Array.isArray(raw)) {
    text = raw
      .map((entry) => {
        if (!entry) return '';
        if (typeof entry === 'string') return entry;
        const header = entry.version ? `v${entry.version}` : '';
        const body = entry.note || '';
        return header ? `${header}\n${body}` : body;
      })
      .filter(Boolean)
      .join('\n');
  } else {
    return [];
  }

  // Convert block/list HTML tags to newlines before stripping remaining tags
  const plain = text
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');

  return plain
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/^[-*•]\s+/, '').replace(/^#{1,6}\s+/, '').trim())
    .filter(Boolean);
}

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function formatFriendlyError(err) {
  const msg = String(err?.message || err || 'Unknown update error');
  if (/net::ERR_|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN/i.test(msg)) {
    return 'Unable to reach the update server. Please check your internet connection.';
  }
  if (/404|Cannot find latest\.yml|No published versions/i.test(msg)) {
    return 'No newer updates are available right now.';
  }
  // Keep error readable without massive stack traces
  return msg.split('\n')[0].slice(0, 180);
}

function createAutoUpdater({ getMainWindow, getIconPath, onStateChange, prepareForQuit }) {
  const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
  const canAutoUpdate = app.isPackaged && !isPortable;

  let checkTimer = null;
  let initialTimer = null;
  let lastCheckWasManual = false;
  let isChecking = false;

  const state = {
    status: 'idle', // 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'up-to-date' | 'error'
    currentVersion: app.getVersion(),
    availableVersion: null,
    releaseDate: null,
    releaseName: null,
    releaseNotes: [],
    releaseUrl: RELEASES_URL,
    progress: null, // { percent, transferred, total, bytesPerSecond }
    error: null,
    lastChecked: null,
    canAutoUpdate,
    isPackaged: app.isPackaged,
    isPortable,
    autoDownload: true
  };

  function emitState() {
    const snapshot = { ...state };
    const win = getMainWindow();
    if (win && !win.isDestroyed() && win.webContents) {
      win.webContents.send('update-status', snapshot);
    }
    if (typeof onStateChange === 'function') {
      onStateChange(snapshot);
    }
  }

  function updateState(patch) {
    Object.assign(state, patch);
    emitState();
  }

  // Configure electron-updater
  autoUpdater.autoDownload = state.autoDownload;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;
  autoUpdater.allowDowngrade = false;
  // Silence verbose default console logs in production
  autoUpdater.logger = {
    info: (...args) => console.log('[Updater]', ...args),
    warn: (...args) => console.warn('[Updater]', ...args),
    error: (...args) => console.error('[Updater]', ...args),
    debug: () => {}
  };

  autoUpdater.on('checking-for-update', () => {
    isChecking = true;
    updateState({
      status: 'checking',
      error: null
    });
  });

  autoUpdater.on('update-available', (info) => {
    isChecking = false;
    const version = info?.version || null;
    updateState({
      status: state.autoDownload ? 'downloading' : 'available',
      availableVersion: version,
      releaseDate: info?.releaseDate || null,
      releaseName: info?.releaseName || (version ? `AthanTime v${version}` : null),
      releaseNotes: parseReleaseNotesToLines(info?.releaseNotes),
      releaseUrl: version ? `${RELEASES_URL}/tag/v${version}` : RELEASES_URL,
      progress: state.autoDownload ? { percent: 0, transferred: 0, total: 0, bytesPerSecond: 0 } : null,
      error: null,
      lastChecked: new Date().toISOString()
    });
  });

  autoUpdater.on('update-not-available', () => {
    isChecking = false;
    updateState({
      status: 'up-to-date',
      availableVersion: null,
      releaseDate: null,
      releaseName: null,
      releaseNotes: [],
      progress: null,
      error: null,
      lastChecked: new Date().toISOString()
    });
  });

  autoUpdater.on('download-progress', (progressObj) => {
    updateState({
      status: 'downloading',
      progress: {
        percent: Math.round((progressObj?.percent || 0) * 10) / 10,
        transferred: progressObj?.transferred || 0,
        total: progressObj?.total || 0,
        bytesPerSecond: progressObj?.bytesPerSecond || 0
      },
      error: null
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    isChecking = false;
    const version = info?.version || state.availableVersion;
    const notes = parseReleaseNotesToLines(info?.releaseNotes);
    updateState({
      status: 'downloaded',
      availableVersion: version,
      releaseDate: info?.releaseDate || state.releaseDate,
      releaseName: info?.releaseName || state.releaseName || (version ? `AthanTime v${version}` : null),
      releaseNotes: notes.length > 0 ? notes : state.releaseNotes,
      releaseUrl: version ? `${RELEASES_URL}/tag/v${version}` : RELEASES_URL,
      progress: { percent: 100, transferred: 1, total: 1, bytesPerSecond: 0 },
      error: null,
      lastChecked: new Date().toISOString()
    });

    // Notify user if window is hidden in tray
    const win = getMainWindow();
    if ((!win || !win.isVisible()) && Notification.isSupported()) {
      try {
        const notification = new Notification({
          title: `AthanTime v${version} Ready to Install`,
          body: 'An update has been downloaded. Open AthanTime to view the changelog and restart to update.',
          icon: getIconPath()
        });
        notification.on('click', () => {
          const w = getMainWindow();
          if (w && !w.isDestroyed()) {
            w.show();
            w.focus();
            w.webContents.send('open-updates-tab');
          }
        });
        notification.show();
      } catch (e) {}
    }
  });

  autoUpdater.on('error', (err) => {
    isChecking = false;
    const rawMsg = String(err?.message || err || '');
    const isNoReleasesYet = /404|Cannot find latest\.yml|No published versions/i.test(rawMsg);

    // On silent background check, do not disturb users with transient network or unpublished repo errors
    if (!lastCheckWasManual) {
      updateState({
        status: isNoReleasesYet ? 'up-to-date' : 'idle',
        progress: null,
        error: null,
        lastChecked: new Date().toISOString()
      });
      return;
    }

    if (isNoReleasesYet) {
      updateState({
        status: 'error',
        progress: null,
        error: 'Update files are still being published. Please click Check for Updates again in a moment.',
        lastChecked: new Date().toISOString()
      });
      return;
    }

    updateState({
      status: 'error',
      progress: null,
      error: formatFriendlyError(err),
      lastChecked: new Date().toISOString()
    });
  });

  /**
   * Fallback check via GitHub Releases REST API for dev mode, Windows Portable builds,
   * or when latest.yml is temporarily missing on GitHub Releases.
   */
  async function checkViaGitHubApi({ manual, disableInAppDownload = false }) {
    isChecking = true;
    updateState({ status: 'checking', error: null });

    try {
      const response = await net.fetch(LATEST_RELEASE_API, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': `AthanTime/${state.currentVersion}`
        }
      });

      if (response.status === 404) {
        isChecking = false;
        updateState({
          status: 'up-to-date',
          availableVersion: null,
          releaseNotes: [],
          error: null,
          lastChecked: new Date().toISOString()
        });
        return { ...state };
      }

      if (!response.ok) {
        throw new Error(`GitHub API responded with status ${response.status}`);
      }

      const data = await response.json();
      const latestVersion = String(data?.tag_name || data?.name || '').replace(/^v/i, '');
      isChecking = false;

      if (latestVersion && compareSemver(latestVersion, state.currentVersion) > 0) {
        updateState({
          status: 'available',
          availableVersion: latestVersion,
          releaseDate: data?.published_at || null,
          releaseName: data?.name || `AthanTime v${latestVersion}`,
          releaseNotes: parseReleaseNotesToLines(data?.body || ''),
          releaseUrl: data?.html_url || `${RELEASES_URL}/tag/v${latestVersion}`,
          canAutoUpdate: disableInAppDownload ? false : canAutoUpdate,
          progress: null,
          error: null,
          lastChecked: new Date().toISOString()
        });
      } else {
        updateState({
          status: 'up-to-date',
          availableVersion: null,
          releaseNotes: [],
          progress: null,
          error: null,
          lastChecked: new Date().toISOString()
        });
      }
      return { ...state };
    } catch (err) {
      isChecking = false;
      if (!manual) {
        updateState({ status: 'idle', error: null, lastChecked: new Date().toISOString() });
      } else {
        updateState({
          status: 'error',
          error: formatFriendlyError(err),
          lastChecked: new Date().toISOString()
        });
      }
      return { ...state };
    }
  }

  async function checkForUpdates({ manual = false } = {}) {
    if (isChecking || state.status === 'downloading') {
      return { ...state };
    }
    if (state.status === 'downloaded') {
      emitState();
      return { ...state };
    }

    lastCheckWasManual = Boolean(manual);
    state.canAutoUpdate = canAutoUpdate;

    if (!canAutoUpdate) {
      return checkViaGitHubApi({ manual: lastCheckWasManual });
    }

    isChecking = true;
    updateState({ status: 'checking', error: null });

    try {
      await autoUpdater.checkForUpdates();
    } catch (err) {
      // Handled by autoUpdater 'error' listener, but guard against rejected promise
      if (isChecking) {
        isChecking = false;
        if (lastCheckWasManual) {
          updateState({ status: 'error', error: formatFriendlyError(err), lastChecked: new Date().toISOString() });
        }
      }
    }
    return { ...state };
  }

  async function downloadUpdate() {
    if (!canAutoUpdate) return { ...state };
    if (state.status === 'downloading' || state.status === 'downloaded') {
      return { ...state };
    }
    try {
      updateState({
        status: 'downloading',
        progress: { percent: 0, transferred: 0, total: 0, bytesPerSecond: 0 },
        error: null
      });
      await autoUpdater.downloadUpdate();
    } catch (err) {
      updateState({
        status: 'error',
        progress: null,
        error: formatFriendlyError(err)
      });
    }
    return { ...state };
  }

  function installUpdate() {
    if (!canAutoUpdate || state.status !== 'downloaded') return false;
    if (typeof prepareForQuit === 'function') {
      prepareForQuit();
    }
    setImmediate(() => {
      // Silent in-place differential update: no setup wizard, automatically relaunches AthanTime
      autoUpdater.quitAndInstall(true, true);
    });
    return true;
  }

  function setAutoDownload(enabled) {
    const val = Boolean(enabled);
    state.autoDownload = val;
    autoUpdater.autoDownload = val;
    emitState();
    return val;
  }

  function startBackgroundChecks() {
    stopBackgroundChecks();
    initialTimer = setTimeout(() => {
      initialTimer = null;
      if (state.autoDownload) {
        checkForUpdates({ manual: false });
      }
    }, INITIAL_CHECK_DELAY_MS);

    checkTimer = setInterval(() => {
      if (state.autoDownload) {
        checkForUpdates({ manual: false });
      }
    }, CHECK_INTERVAL_MS);
  }

  function stopBackgroundChecks() {
    if (initialTimer) {
      clearTimeout(initialTimer);
      initialTimer = null;
    }
    if (checkTimer) {
      clearInterval(checkTimer);
      checkTimer = null;
    }
  }

  // Register IPC handlers
  ipcMain.handle('get-app-version', () => app.getVersion());
  ipcMain.handle('get-update-state', () => ({ ...state }));
  ipcMain.handle('check-for-updates', () => checkForUpdates({ manual: true }));
  ipcMain.handle('download-update', () => downloadUpdate());
  ipcMain.handle('install-update', () => installUpdate());
  ipcMain.on('set-auto-update', (_, enabled) => setAutoDownload(enabled));

  return {
    getState: () => ({ ...state }),
    checkForUpdates,
    downloadUpdate,
    installUpdate,
    setAutoDownload,
    startBackgroundChecks,
    stopBackgroundChecks
  };
}

module.exports = {
  createAutoUpdater,
  RELEASES_URL
};
