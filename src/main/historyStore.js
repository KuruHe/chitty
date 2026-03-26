const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

const HISTORY_LIMIT = 20;
let historyPath = '';

function initializeHistoryStore() {
  historyPath = path.join(app.getPath('userData'), 'history.json');

  if (!fs.existsSync(historyPath)) {
    fs.writeFileSync(historyPath, '[]', 'utf8');
  }
}

function readHistory() {
  if (!historyPath) {
    initializeHistoryStore();
  }

  try {
    return JSON.parse(fs.readFileSync(historyPath, 'utf8'));
  } catch (_error) {
    return [];
  }
}

function saveEntry(entry) {
  const current = readHistory();
  const next = [entry, ...current].slice(0, HISTORY_LIMIT);
  fs.writeFileSync(historyPath, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

module.exports = {
  initializeHistoryStore,
  readHistory,
  saveEntry
};
