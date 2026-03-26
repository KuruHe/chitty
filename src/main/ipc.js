const { clipboard, ipcMain, shell } = require('electron');
const { captureScreen, cropScreenshot } = require('./screenshot');
const { runOcr } = require('../services/ocr');
const { askOpenAi } = require('../services/openai');
const { classifyPrompt } = require('../shared/promptClassifier');
const { readHistory, saveEntry } = require('./historyStore');

let latestCapture = null;

function wireIpcHandlers({ getOverlayWindow, getSelectionWindow, setCaptureState, getCaptureState }) {
  ipcMain.handle('app:get-bootstrap', () => ({
    shortcut: 'Ctrl/Cmd + Shift + A',
    history: readHistory()
  }));

  ipcMain.handle('capture:start', async () => {
    if (getCaptureState()) {
      return { ok: false, message: 'A capture is already running.' };
    }

    setCaptureState(true);
    const overlayWindow = getOverlayWindow();
    const selectionWindow = getSelectionWindow();

    try {
      const screenshot = await captureScreen();
      latestCapture = { screenshot };
      selectionWindow.show();
      selectionWindow.focus();
      selectionWindow.webContents.send('selection:open', {
        image: screenshot.toString('base64')
      });

      overlayWindow.webContents.send('capture:status', {
        type: 'info',
        message: 'Drag to select an area or press Enter for the full screen.'
      });

      return { ok: true };
    } catch (error) {
      setCaptureState(false);
      overlayWindow.webContents.send('capture:error', error.message);
      return { ok: false, message: error.message };
    }
  });

  ipcMain.handle('selection:submit', async (_event, payload) => {
    const overlayWindow = getOverlayWindow();
    const selectionWindow = getSelectionWindow();

    try {
      if (!latestCapture?.screenshot) {
        throw new Error('No screenshot is available for processing.');
      }

      selectionWindow.hide();
      overlayWindow.show();
      overlayWindow.focus();
      overlayWindow.webContents.send('capture:status', {
        type: 'info',
        message: 'Running OCR...'
      });

      const selectedBuffer = payload?.useFullScreen
        ? latestCapture.screenshot
        : await cropScreenshot(latestCapture.screenshot, payload.region);

      const extractedText = await runOcr(selectedBuffer);
      const promptType = classifyPrompt(extractedText);

      overlayWindow.webContents.send('capture:status', {
        type: 'info',
        message: 'Asking OpenAI...'
      });

      const answer = await askOpenAi({
        extractedText,
        promptType
      });

      const entry = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        promptType,
        extractedText,
        answer
      };

      latestCapture = {
        screenshot: latestCapture.screenshot,
        extractedText,
        promptType,
        answer
      };

      const history = saveEntry(entry);
      overlayWindow.webContents.send('capture:complete', { entry, history });
      return { ok: true };
    } catch (error) {
      overlayWindow.webContents.send('capture:error', error.message);
      return { ok: false, message: error.message };
    } finally {
      setCaptureState(false);
    }
  });

  ipcMain.handle('selection:cancel', () => {
    getSelectionWindow().hide();
    setCaptureState(false);
    getOverlayWindow().webContents.send('capture:status', {
      type: 'idle',
      message: 'Capture canceled.'
    });
    return { ok: true };
  });

  ipcMain.handle('capture:reask', async () => {
    const overlayWindow = getOverlayWindow();

    if (!latestCapture?.extractedText) {
      throw new Error('No previous OCR result is available.');
    }

    setCaptureState(true);
    overlayWindow.webContents.send('capture:status', {
      type: 'info',
      message: 'Re-asking OpenAI...'
    });

    try {
      const answer = await askOpenAi({
        extractedText: latestCapture.extractedText,
        promptType: latestCapture.promptType
      });

      const entry = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        promptType: latestCapture.promptType,
        extractedText: latestCapture.extractedText,
        answer
      };

      latestCapture.answer = answer;
      const history = saveEntry(entry);
      overlayWindow.webContents.send('capture:complete', { entry, history });
      return { ok: true };
    } finally {
      setCaptureState(false);
    }
  });

  ipcMain.handle('history:copy', (_event, response) => {
    clipboard.writeText(response);
    return { ok: true };
  });

  ipcMain.handle('history:open-link', (_event, url) => shell.openExternal(url));
}

module.exports = {
  wireIpcHandlers
};
