const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('selectionBridge', {
  submit: (payload) => ipcRenderer.invoke('selection:submit', payload),
  cancel: () => ipcRenderer.invoke('selection:cancel'),
  onOpen: (callback) => ipcRenderer.on('selection:open', (_event, payload) => callback(payload))
});
