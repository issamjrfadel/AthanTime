const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  onMaximizedChange: (callback) => {
    const handler = (_, state) => callback(state);
    ipcRenderer.on('window-maximized-state', handler);
    return () => ipcRenderer.removeListener('window-maximized-state', handler);
  },
  showNotification: (payload) => ipcRenderer.send('show-notification', payload),
  updateTray: (data) => ipcRenderer.send('update-tray', data),
  pickCustomSound: () => ipcRenderer.invoke('pick-custom-sound'),
  getAutostart: () => ipcRenderer.invoke('get-autostart'),
  setAutostart: (enabled) => ipcRenderer.invoke('set-autostart', enabled),
  onAutostartChanged: (callback) => {
    const handler = (_, state) => callback(state);
    ipcRenderer.on('autostart-changed', handler);
    return () => ipcRenderer.removeListener('autostart-changed', handler);
  },
  openExternal: (url) => ipcRenderer.send('open-external', url),
  onStopAdhan: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('stop-adhan-from-tray', handler);
    return () => ipcRenderer.removeListener('stop-adhan-from-tray', handler);
  },
  sendAudioPlaybackState: (state) => ipcRenderer.send('audio-playback-state', state),
  setMuteOtherAudio: (enabled) => ipcRenderer.send('set-mute-other-audio', enabled),
  moveWindowBy: (dx, dy) => ipcRenderer.send('window-move-by', { dx, dy }),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getUpdateState: () => ipcRenderer.invoke('get-update-state'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  downloadUpdate: () => ipcRenderer.invoke('download-update'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  setAutoUpdate: (enabled) => ipcRenderer.send('set-auto-update', enabled),
  onUpdateStatus: (callback) => {
    const handler = (_, state) => callback(state);
    ipcRenderer.on('update-status', handler);
    return () => ipcRenderer.removeListener('update-status', handler);
  },
  onOpenUpdatesTab: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('open-updates-tab', handler);
    return () => ipcRenderer.removeListener('open-updates-tab', handler);
  }
});
