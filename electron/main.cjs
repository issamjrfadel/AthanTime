const { app, BrowserWindow, ipcMain, Tray, Menu, Notification, dialog, shell, nativeImage, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { spawn } = require('child_process');
const os = require('os');
const { createAutoUpdater } = require('./updater.cjs');

const ALLOWED_AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac', '.opus']);

// Seamlessly carry over user settings when upgrading from legacy Noor Athan to AthanTime
function migrateLegacyUserData() {
  try {
    const currentUserData = app.getPath('userData');
    const legacyUserData = path.join(app.getPath('appData'), 'noor-athan');
    if (path.resolve(currentUserData) === path.resolve(legacyUserData)) return;
    if (!fs.existsSync(legacyUserData)) return;

    const currentLocalStorage = path.join(currentUserData, 'Local Storage');
    const legacyLocalStorage = path.join(legacyUserData, 'Local Storage');
    if (!fs.existsSync(currentLocalStorage) && fs.existsSync(legacyLocalStorage)) {
      fs.mkdirSync(currentUserData, { recursive: true });
      fs.cpSync(legacyLocalStorage, currentLocalStorage, { recursive: true });
    }

    const currentFlag = path.join(currentUserData, 'autostart-prompted');
    const legacyFlag = path.join(legacyUserData, 'autostart-prompted');
    if (!fs.existsSync(currentFlag) && fs.existsSync(legacyFlag)) {
      fs.mkdirSync(currentUserData, { recursive: true });
      fs.copyFileSync(legacyFlag, currentFlag);
    }
  } catch (err) {
    console.warn('Legacy userData migration skipped:', err.message);
  }
}

migrateLegacyUserData();

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'athantime-audio',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  },
  {
    scheme: 'noor-audio',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  }
]);

let mainWindow = null;
let tray = null;
let isQuitting = false;
let updater = null;
let latestUpdateState = null;
let latestTrayData = {
  nextPrayerName: 'Loading...',
  timeLeftStr: '',
  currentPrayerName: '',
  prayers: []
};
let isAdhanPlaying = false;
let audioMuterProcess = null;
let userMuteOtherAudio = true;

function getAudioMuterPath() {
  if (process.platform !== 'win32') return null;
  const candidates = app.isPackaged
    ? [path.join(process.resourcesPath, 'tools', 'audio-muter.exe')]
    : [
        path.join(__dirname, '..', 'tools', 'audio-muter.exe'),
        path.join(app.getAppPath(), 'tools', 'audio-muter.exe')
      ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }
  return null;
}

const MAX_MUTE_DURATION_MS = 8 * 60 * 1000;
let stopMuteTimer = null;
let maxMuteTimer = null;

function startMutingOtherAudio() {
  if (process.platform !== 'win32') return;
  if (stopMuteTimer) {
    clearTimeout(stopMuteTimer);
    stopMuteTimer = null;
  }
  if (audioMuterProcess) return;

  const exePath = getAudioMuterPath();
  if (!exePath) {
    console.warn('Audio muter executable not found.');
    return;
  }

  const pidsToExclude = [String(process.pid)];
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
    try {
      const rendererPid = mainWindow.webContents.getOSProcessId();
      if (rendererPid) pidsToExclude.push(String(rendererPid));
    } catch (e) {}
  }

  try {
    const proc = spawn(exePath, ['watch', String(process.pid), ...pidsToExclude], {
      windowsHide: true,
      stdio: ['pipe', 'ignore', 'ignore']
    });
    audioMuterProcess = proc;

    if (maxMuteTimer) clearTimeout(maxMuteTimer);
    maxMuteTimer = setTimeout(() => {
      maxMuteTimer = null;
      stopMutingOtherAudioNow();
    }, MAX_MUTE_DURATION_MS);

    proc.on('close', () => {
      if (audioMuterProcess === proc) {
        audioMuterProcess = null;
        if (maxMuteTimer) {
          clearTimeout(maxMuteTimer);
          maxMuteTimer = null;
        }
      }
    });

    proc.on('error', (err) => {
      console.error('Audio muter process error:', err);
      if (audioMuterProcess === proc) audioMuterProcess = null;
    });
  } catch (err) {
    console.error('Failed to spawn audio muter process:', err);
    audioMuterProcess = null;
  }
}

function stopMutingOtherAudioNow() {
  if (stopMuteTimer) {
    clearTimeout(stopMuteTimer);
    stopMuteTimer = null;
  }
  if (maxMuteTimer) {
    clearTimeout(maxMuteTimer);
    maxMuteTimer = null;
  }
  const proc = audioMuterProcess;
  audioMuterProcess = null;
  if (!proc) return;

  // Ask the watcher to restore what it muted and exit on its own.
  try {
    proc.stdin.write('stop\n');
    proc.stdin.end();
  } catch (e) {}

  // Safety net: if it hangs, kill it and restore from the saved state file.
  const killTimer = setTimeout(() => {
    try {
      if (proc.exitCode === null) proc.kill();
    } catch (e) {}
    unmuteFallback();
  }, 5000);
  proc.once('close', () => clearTimeout(killTimer));
}

function stopMutingOtherAudio() {
  if (!audioMuterProcess || stopMuteTimer) return;
  stopMuteTimer = setTimeout(stopMutingOtherAudioNow, 600);
}

function unmuteFallback() {
  if (process.platform !== 'win32') return;
  const exePath = getAudioMuterPath();
  if (!exePath) return;
  try {
    const stateFile = path.join(os.tmpdir(), 'athantime_muted_sessions.txt');
    if (fs.existsSync(stateFile)) {
      spawn(exePath, ['unmute'], { windowsHide: true, stdio: 'ignore', detached: true }).unref();
    }
  } catch (e) {}
}

process.on('exit', () => {
  stopMutingOtherAudioNow();
});

// Ensure single instance of AthanTime
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (_, commandLine) => {
    if (commandLine && commandLine.includes('--stop-adhan')) {
      if (mainWindow) {
        mainWindow.webContents.send('stop-adhan-from-tray');
      }
      stopMutingOtherAudio();
      return;
    }
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.setAlwaysOnTop(true);
      mainWindow.focus();
      mainWindow.setAlwaysOnTop(false);
    }
  });
}

// Autoplay policy: allow audio playback (Adhan and Bismillah startup) without requiring user gesture/click
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'PreloadMediaEngagementData,AutoplayIgnoreWebAudio');
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=128');

// Use the native OS location provider on Windows (Windows.Devices.Geolocation).
// Without this, Electron falls back to Google's network location API, which needs an API key.
if (process.platform === 'win32') {
  app.commandLine.appendSwitch('enable-features', 'WinrtGeolocationImplementation');
}

let trimTimer = null;
function requestMemoryTrim() {
  if (process.platform !== 'win32') return;
  if (trimTimer) clearTimeout(trimTimer);
  trimTimer = setTimeout(() => {
    trimTimer = null;
    const exePath = getAudioMuterPath();
    if (!exePath) return;
    try {
      spawn(exePath, ['trim'], {
        windowsHide: true,
        stdio: 'ignore',
        detached: true
      }).unref();
    } catch (e) {}
  }, 1000);
}

function getIconPath() {
  const devPath = path.join(__dirname, '../public/icon.png');
  const prodPath = path.join(__dirname, '../dist/icon.png');
  return fs.existsSync(devPath) ? devPath : prodPath;
}

function getTrayIcon() {
  const devPath = path.join(__dirname, '../public/tray-icon.png');
  const prodPath = path.join(__dirname, '../dist/tray-icon.png');
  const trayPath = fs.existsSync(devPath) ? devPath : prodPath;
  let image = nativeImage.createFromPath(trayPath);
  if (process.platform === 'darwin') {
    image = image.resize({ width: 18, height: 18, quality: 'best' });
  } else {
    image = image.resize({ width: 32, height: 32, quality: 'best' });
  }
  return image;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 780,
    minWidth: 480,
    minHeight: 500,
    frame: process.platform === 'darwin', // Native titlebar on macOS, custom frameless on Windows & Linux
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : undefined,
    backgroundColor: '#041d15',
    show: false,
    resizable: true,
    icon: getIconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true, // custom local audio served via athantime-audio:// protocol
      backgroundThrottling: false, // keep the prayer clock accurate while hidden in tray
      autoplayPolicy: 'no-user-gesture-required' // Adhan must play without a click
    }
  });

  // Show the window unless the app was launched silently at login (stays in tray)
  mainWindow.once('ready-to-show', () => {
    if (!launchedHidden()) {
      mainWindow.show();
    } else {
      requestMemoryTrim();
    }
  });

  // Track maximize state
  mainWindow.on('maximize', () => mainWindow.webContents.send('window-maximized-state', true));
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window-maximized-state', false));

  // Minimize to tray on close
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('hide', () => {
    requestMemoryTrim();
  });

  mainWindow.on('minimize', () => {
    requestMemoryTrim();
  });

  // Load URL or static production build
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

let lastRenderedTraySig = '';
let lastUserTasksLang = null;

function updateTrayMenu() {
  if (!tray) return;

  const ar = latestTrayData.language === 'ar';
  const updStatus = latestUpdateState?.status || 'idle';
  const updVer = latestUpdateState?.availableVersion || '';
  const sig = `${latestTrayData.language}|${latestTrayData.nextPrayerName}|${latestTrayData.timeLeftStr}|${isAdhanPlaying}|${updStatus}|${updVer}|${(latestTrayData.prayers || []).map(p => p.timeStr).join(',')}`;
  if (sig === lastRenderedTraySig) {
    return;
  }
  lastRenderedTraySig = sig;

  const tooltip = ar
    ? `وقت الأذان (AthanTime) - القادمة: ${latestTrayData.nextPrayerName} (${latestTrayData.timeLeftStr})`
    : `AthanTime - Next: ${latestTrayData.nextPrayerName} (${latestTrayData.timeLeftStr})`;
  tray.setToolTip(tooltip);

  const prayerSubmenu = (latestTrayData.prayers || []).map((p) => ({
    label: `${p.name}: ${p.timeStr}`,
    enabled: false
  }));

  const updateMenuItem =
    updStatus === 'downloaded' && updVer
      ? {
          label: ar ? `✨ إعادة التشغيل للتحديث (v${updVer})` : `✨ Restart to Install v${updVer}`,
          click: () => {
            if (updater) updater.installUpdate();
          }
        }
      : {
          label: ar ? 'التحقق من التحديثات...' : 'Check for Updates...',
          click: () => {
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.show();
              mainWindow.focus();
              mainWindow.webContents.send('open-updates-tab');
            }
            if (updater) updater.checkForUpdates({ manual: true });
          }
        };

  const contextMenu = Menu.buildFromTemplate([
    {
      label: ar ? 'فتح وقت الأذان (AthanTime)' : 'Open AthanTime',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: ar
        ? (isAdhanPlaying ? '⏹ إيقاف الأذان (يعمل الآن...)' : '⏹ إيقاف الأذان')
        : (isAdhanPlaying ? '⏹ Stop Adhan Audio (Playing...)' : '⏹ Stop Adhan Audio'),
      enabled: true,
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('stop-adhan-from-tray');
        }
        stopMutingOtherAudio();
      }
    },
    { type: 'separator' },
    {
      label: ar
        ? `الصلاة القادمة: ${latestTrayData.nextPrayerName} بعد ${latestTrayData.timeLeftStr}`
        : `Next Prayer: ${latestTrayData.nextPrayerName} in ${latestTrayData.timeLeftStr}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: ar ? 'مواقيت اليوم' : "Today's Timetable",
      submenu: prayerSubmenu.length > 0
        ? prayerSubmenu
        : [{ label: ar ? 'جارٍ تحميل المواقيت...' : 'Loading times...', enabled: false }]
    },
    { type: 'separator' },
    updateMenuItem,
    {
      label: `AthanTime v${app.getVersion()}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: ar ? 'إنهاء التطبيق' : 'Quit AthanTime',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  if (process.platform === 'win32' && lastUserTasksLang !== latestTrayData.language) {
    lastUserTasksLang = latestTrayData.language;
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setUserTasks([
      {
        program: exePath,
        arguments: '--stop-adhan',
        title: ar ? 'إيقاف الأذان' : 'Stop Adhan Audio',
        description: ar ? 'إيقاف تشغيل أذان الصلاة الحالي' : 'Stop any currently playing prayer adhan',
        iconPath: getIconPath(),
        iconIndex: 0
      }
    ]);
  }
}

function createTray() {
  const icon = getTrayIcon();
  tray = new Tray(icon);
  tray.setToolTip(`AthanTime v${app.getVersion()} - Islamic Prayer Times`);

  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  updateTrayMenu();
}

// ---------- Auto-start at boot ----------
const AUTOSTART_ARG = '--hidden';

function linuxAutostartFile() {
  return path.join(app.getPath('home'), '.config', 'autostart', 'athantime.desktop');
}

function getAutostartEnabled() {
  if (process.platform === 'linux') return fs.existsSync(linuxAutostartFile());
  const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
  return app.getLoginItemSettings({ path: exePath, args: [AUTOSTART_ARG] }).openAtLogin;
}

function setAutostartEnabled(enabled) {
  // Never register the dev Electron binary as a startup item
  if (!app.isPackaged) return getAutostartEnabled();

  if (process.platform === 'linux') {
    const file = linuxAutostartFile();
    if (enabled) {
      // AppImage exposes its real path via APPIMAGE; otherwise use the installed executable
      const exec = process.env.APPIMAGE || process.execPath;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(
        file,
        `[Desktop Entry]\nType=Application\nName=AthanTime\nComment=Prayer times and Adhan\nExec="${exec}" ${AUTOSTART_ARG}\nIcon=athantime\nTerminal=false\nX-GNOME-Autostart-enabled=true\n`
      );
    } else if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  } else {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setLoginItemSettings({
      openAtLogin: Boolean(enabled),
      openAsHidden: true, // macOS
      path: exePath,
      args: [AUTOSTART_ARG]
    });
  }
  return getAutostartEnabled();
}

function launchedHidden() {
  return (
    process.argv.includes(AUTOSTART_ARG) ||
    (process.platform === 'darwin' && app.getLoginItemSettings().wasOpenedAsHidden)
  );
}

// Ask once, on first launch of an installed build, whether to start with the machine
async function promptAutostartOnFirstRun() {
  if (!app.isPackaged) return;
  const flag = path.join(app.getPath('userData'), 'autostart-prompted');
  if (fs.existsSync(flag)) return;
  fs.writeFileSync(flag, '1');

  const osArabic = app.getLocale().toLowerCase().startsWith('ar');
  const { response } = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    title: 'AthanTime',
    message: osArabic
      ? 'هل تريد تشغيل AthanTime تلقائياً عند بدء تشغيل الحاسوب؟'
      : 'Start AthanTime automatically when your computer starts?',
    detail: osArabic
      ? 'يضمن ذلك رفع الأذان في وقته دون الحاجة إلى فتح التطبيق. يمكنك تغيير ذلك في أي وقت من الإعدادات > التفضيلات.'
      : 'This makes sure the Adhan plays on time without opening the app. You can change this anytime in Settings > Preferences.',
    buttons: osArabic ? ['نعم، شغّله مع الجهاز', 'لا، شكراً'] : ['Yes, start at boot', 'No thanks'],
    defaultId: 0,
    cancelId: 1
  });
  if (response === 0) {
    setAutostartEnabled(true);
    if (mainWindow) mainWindow.webContents.send('autostart-changed', true);
  }
}

app.whenReady().then(() => {
  // Serve user-selected local audio files safely without disabling webSecurity.
  const handleLocalAudioProtocol = (request) => {
    try {
      const reqUrl = new URL(request.url);
      const rawPath = reqUrl.searchParams.get('path');
      if (!rawPath) return new Response('Missing path', { status: 400 });
      const resolved = path.resolve(rawPath);
      const ext = path.extname(resolved).toLowerCase();
      if (!ALLOWED_AUDIO_EXTENSIONS.has(ext)) {
        return new Response('Unsupported audio type', { status: 403 });
      }
      const stat = fs.statSync(resolved);
      if (!stat.isFile()) {
        return new Response('Not found', { status: 404 });
      }
      return net.fetch(pathToFileURL(resolved).toString());
    } catch {
      return new Response('Not found', { status: 404 });
    }
  };
  protocol.handle('athantime-audio', handleLocalAudioProtocol);
  protocol.handle('noor-audio', handleLocalAudioProtocol);

  // Restore any app audio left muted if a previous run crashed mid-Adhan.
  unmuteFallback();
  createWindow();
  createTray();

  updater = createAutoUpdater({
    getMainWindow: () => mainWindow,
    getIconPath,
    onStateChange: (snapshot) => {
      latestUpdateState = snapshot;
      updateTrayMenu();
    },
    prepareForQuit: () => {
      isQuitting = true;
      stopMutingOtherAudioNow();
      if (updater) updater.stopBackgroundChecks();
      if (tray) {
        try { tray.destroy(); } catch (e) {}
        tray = null;
      }
    }
  });
  updater.startBackgroundChecks();

  // On Windows, set taskbar JumpList tasks (accessible by right-clicking app icon on taskbar)
  if (process.platform === 'win32') {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setUserTasks([
      {
        program: exePath,
        arguments: '--stop-adhan',
        title: 'Stop Adhan Audio',
        description: 'Stop any currently playing prayer adhan',
        iconPath: getIconPath(),
        iconIndex: 0
      }
    ]);
  }

  mainWindow.once('ready-to-show', () => {
    if (!launchedHidden()) promptAutostartOnFirstRun();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  if (updater) updater.stopBackgroundChecks();
  stopMutingOtherAudioNow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Keep running in tray on Windows and Linux
  }
});

// IPC Communication Handlers
ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window-maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.on('window-move-by', (_, { dx, dy }) => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  }
  const [x, y] = mainWindow.getPosition();
  mainWindow.setPosition(Math.round(x + (dx || 0)), Math.round(y + (dy || 0)));
});

ipcMain.on('show-notification', (_, { title, body }) => {
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: title || 'AthanTime',
      body: body || 'Prayer time notification',
      icon: getIconPath()
    });
    notification.on('click', () => {
      if (mainWindow) {
        if (!mainWindow.isVisible()) mainWindow.show();
        mainWindow.focus();
      }
    });
    notification.show();
  }
});

ipcMain.on('update-tray', (_, data) => {
  if (data) {
    latestTrayData = { ...latestTrayData, ...data };
    updateTrayMenu();
  }
});

ipcMain.on('audio-playback-state', (_, data) => {
  let playing = false;
  let prayerId = null;

  if (typeof data === 'boolean') {
    playing = data;
  } else if (typeof data === 'object' && data !== null) {
    playing = Boolean(data.isPlaying);
    prayerId = data.prayerId;
    if (typeof data.muteOtherAudio === 'boolean') {
      userMuteOtherAudio = data.muteOtherAudio;
    }
  }

  isAdhanPlaying = playing;
  updateTrayMenu();

  if (process.platform === 'win32') {
    if (playing && userMuteOtherAudio && prayerId !== 'startup' && prayerId !== 'takbir') {
      startMutingOtherAudio();
    } else {
      stopMutingOtherAudio();
    }
  }
});

ipcMain.on('set-mute-other-audio', (_, enabled) => {
  userMuteOtherAudio = Boolean(enabled);
  if (!userMuteOtherAudio) {
    stopMutingOtherAudioNow();
  } else if (isAdhanPlaying) {
    startMutingOtherAudio();
  }
});

ipcMain.handle('pick-custom-sound', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Custom Adhan Audio File',
    filters: [
      { name: 'Audio Files', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('get-autostart', () => getAutostartEnabled());

ipcMain.handle('set-autostart', (_, enabled) => setAutostartEnabled(enabled));

ipcMain.on('open-external', (_, url) => {
  if (url && (url.startsWith('https://') || url.startsWith('http://'))) {
    shell.openExternal(url);
  }
});
