const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('grabfind', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  connect: () => ipcRenderer.invoke('connect'),
  setTokens: (tokens) => ipcRenderer.invoke('set-tokens', tokens),
  logout: () => ipcRenderer.invoke('logout'),
  startWatching: () => ipcRenderer.invoke('start-watching'),
  stopWatching: () => ipcRenderer.invoke('stop-watching'),
  onAuthSuccess: (cb) => ipcRenderer.on('auth-success', cb),
  onWatchStarted: (cb) => ipcRenderer.on('watch-started', cb),
  onWatchStopped: (cb) => ipcRenderer.on('watch-stopped', cb),
  onUploadSuccess: (cb) => ipcRenderer.on('upload-success', cb),
  onUploadError: (cb) => ipcRenderer.on('upload-error', cb)
});
