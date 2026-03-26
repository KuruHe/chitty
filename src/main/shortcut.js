const { globalShortcut } = require('electron');

const DEFAULT_SHORTCUT = 'CommandOrControl+Shift+A';

function registerShortcuts({ onCapture }) {
  const registered = globalShortcut.register(DEFAULT_SHORTCUT, onCapture);
  if (!registered) {
    throw new Error(`Failed to register global shortcut: ${DEFAULT_SHORTCUT}`);
  }
}

function unregisterShortcuts() {
  globalShortcut.unregisterAll();
}

module.exports = {
  DEFAULT_SHORTCUT,
  registerShortcuts,
  unregisterShortcuts
};
