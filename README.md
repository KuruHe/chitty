# Chitty

Chitty is a cross-platform Electron desktop app that listens for a global shortcut, captures a screenshot, extracts text with OCR, sends that text to OpenAI, and shows the answer in a floating always-on-top overlay.

## Features

- Global shortcut: `Ctrl/Cmd + Shift + A`
- Full-screen capture with interactive area selection
- OCR powered by `tesseract.js`
- OpenAI responses with prompt-type detection
- Floating overlay UI with copy and re-ask actions
- Local history of previous screenshot queries
- Packaging configuration for macOS, Windows, and Linux

## Project Structure

```text
chitty/
├── scripts/
│   └── check.js
├── src/
│   ├── main/
│   │   ├── historyStore.js
│   │   ├── index.js
│   │   ├── ipc.js
│   │   ├── preload.js
│   │   ├── screenshot.js
│   │   ├── selectionPreload.js
│   │   ├── shortcut.js
│   │   └── windows.js
│   ├── renderer/
│   │   ├── app.js
│   │   ├── index.html
│   │   ├── selection.css
│   │   ├── selection.html
│   │   ├── selection.js
│   │   └── styles.css
│   ├── services/
│   │   ├── ocr.js
│   │   └── openai.js
│   └── shared/
│       └── promptClassifier.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Add your OpenAI API key in `.env`:

   ```bash
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-4.1-mini
   ```

4. Start the app:

   ```bash
   npm start
   ```

## Build Commands

- Syntax check: `npm run check`
- Build unpacked app: `npm run build`
- Build distributables: `npm run dist`

## Platform Notes

- macOS requires Screen Recording permission for screenshot capture.
- Windows and Linux may require desktop environment support for global shortcuts.
- The app uses only official OS permissions and Electron APIs.

## Architecture Notes

- `src/main`: Electron main-process orchestration, window lifecycle, shortcut registration, and IPC.
- `src/renderer`: Overlay and region-selection UIs.
- `src/services/ocr.js`: OCR pipeline.
- `src/services/openai.js`: OpenAI request wrapper.
- `src/shared/promptClassifier.js`: Lightweight question-type classification for better prompting.

## Git Workflow

Suggested workflow for continued development:

```bash
git checkout -b feature/screenshot-assistant
git add .
git commit -m "feat: scaffold screenshot assistant desktop app"
git push -u origin feature/screenshot-assistant
```
