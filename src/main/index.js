const path = require('node:path');
const { app, BrowserWindow, dialog, nativeTheme } = require('electron');
const dotenv = require('dotenv');
const { createOverlayWindow, createSelectionWindow, focusOverlayWindow } = require('./windows');
const { registerShortcuts, unregisterShortcuts } = require('./shortcut');
const { wireIpcHandlers } = require('./ipc');
const { initializeHistoryStore } = require('./historyStore');

dotenv.config();

nativeTheme.themeSource = 'dark';

let isCaptureRunning = false;
let hasBootstrapped = false;

async function bootstrap() {
  if (hasBootstrapped) {
    return;
  }

  hasBootstrapped = true;
  initializeHistoryStore();
  const overlayWindow = createOverlayWindow();
  const selectionWindow = createSelectionWindow();

  wireIpcHandlers({
    getOverlayWindow: () => overlayWindow,
    getSelectionWindow: () => selectionWindow,
    setCaptureState: (value) => {
      isCaptureRunning = value;
    },
    getCaptureState: () => isCaptureRunning
  });

  registerShortcuts({
    onCapture: async () => {
      if (isCaptureRunning) {
        return;
      }

      focusOverlayWindow(overlayWindow);
      overlayWindow.webContents.send('capture:status', {
        type: 'info',
        message: 'Capturing screen...'
      });
      overlayWindow.showInactive();

      try {
        await overlayWindow.webContents.executeJavaScript('window.__CHITTY_READY__ === true', true);
        overlayWindow.webContents.send('capture:requested');
      } catch (error) {
        overlayWindow.webContents.send('capture:error', error.message);
      }
    }
  });
}

app.whenReady().then(bootstrap);

app.on('activate', () => {
  const existingWindow = BrowserWindow.getAllWindows().find((window) => !window.isDestroyed());
  if (!existingWindow) {
    bootstrap();
    return;
  }

  focusOverlayWindow(existingWindow);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  unregisterShortcuts();
});

app.on('render-process-gone', async (_event, webContents, details) => {
  const window = BrowserWindow.fromWebContents(webContents);
  const relative = window ? path.basename(window.webContents.getURL()) : 'unknown';
  await dialog.showMessageBox({
    type: 'warning',
    title: 'Renderer crashed',
    message: `The ${relative} renderer exited unexpectedly.`,
    detail: details.reason
  });
});
