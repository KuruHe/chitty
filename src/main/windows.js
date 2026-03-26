const path = require('node:path');
const { BrowserWindow, screen } = require('electron');

function createOverlayWindow() {
  const window = new BrowserWindow({
    width: 440,
    height: 700,
    minWidth: 380,
    minHeight: 520,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    movable: true,
    show: false,
    title: 'Chitty',
    vibrancy: process.platform === 'darwin' ? 'under-window' : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  window.setAlwaysOnTop(true, 'screen-saver');
  window.loadFile(path.join(__dirname, '../renderer/index.html'));

  window.once('ready-to-show', () => {
    const display = screen.getPrimaryDisplay();
    const { width } = display.workAreaSize;
    window.setPosition(Math.max(width - 480, 20), 40);
    window.showInactive();
  });

  return window;
}

function createSelectionWindow() {
  const display = screen.getPrimaryDisplay();
  const window = new BrowserWindow({
    width: display.bounds.width,
    height: display.bounds.height,
    x: display.bounds.x,
    y: display.bounds.y,
    frame: false,
    fullscreenable: false,
    transparent: false,
    backgroundColor: '#111318',
    show: false,
    movable: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'selectionPreload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  window.setAlwaysOnTop(true, 'screen-saver');
  window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  window.loadFile(path.join(__dirname, '../renderer/selection.html'));

  return window;
}

function focusOverlayWindow(window) {
  if (!window || window.isDestroyed()) {
    return;
  }

  window.setAlwaysOnTop(true, 'screen-saver');
  window.show();
  window.focus();
}

module.exports = {
  createOverlayWindow,
  createSelectionWindow,
  focusOverlayWindow
};
