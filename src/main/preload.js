const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chitty', {
  bootstrap: () => ipcRenderer.invoke('app:get-bootstrap'),
  startCapture: () => ipcRenderer.invoke('capture:start'),
  reask: () => ipcRenderer.invoke('capture:reask'),
  copyResponse: (response) => ipcRenderer.invoke('history:copy', response),
  openExternal: (url) => ipcRenderer.invoke('history:open-link', url),
  onCaptureRequested: (callback) => ipcRenderer.on('capture:requested', callback),
  onCaptureStatus: (callback) => ipcRenderer.on('capture:status', (_event, payload) => callback(payload)),
  onCaptureComplete: (callback) => ipcRenderer.on('capture:complete', (_event, payload) => callback(payload)),
  onCaptureError: (callback) => ipcRenderer.on('capture:error', (_event, message) => callback(message))
});
