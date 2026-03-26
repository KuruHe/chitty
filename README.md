# Chitty

<p align="center">
  <strong>AI-powered screenshot assistant for Windows, macOS, and Linux.</strong>
</p>

<p align="center">
  Capture any part of your screen, extract text with OCR, send it to OpenAI, and get a polished answer back in a floating desktop overlay.
</p>

<p align="center">
  <a href="https://github.com/KuruHe/chitty">Repository</a> ·
  <a href="https://github.com/KuruHe/chitty/issues">Issues</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a>
</p>

## Overview

Chitty is a cross-platform Electron application designed for fast, context-aware help from anything visible on your screen. It combines screenshot capture, OCR, prompt classification, and OpenAI responses into a lightweight desktop workflow that stays out of the way until you need it.

The current implementation focuses on a clean architecture, a professional dark UI, and a foundation that can scale into a fully packaged desktop product.

## Highlights

- Global shortcut trigger with `Ctrl/Cmd + Shift + A`
- Full-screen screenshot capture and manual area selection
- OCR text extraction powered by `tesseract.js`
- OpenAI integration with configurable model selection
- Floating always-on-top overlay with copy and re-ask actions
- Lightweight history for previous queries
- Modular Electron architecture with clear separation of concerns
- Packaging support for macOS, Windows, and Linux

## Demo Flow

1. Press the global shortcut.
2. Select the region you want to analyze, or submit the full screen.
3. Chitty extracts text from the image.
4. The text is classified and sent to OpenAI.
5. The response appears in a draggable floating overlay.

## Tech Stack

- Electron
- Node.js
- Tesseract OCR via `tesseract.js`
- OpenAI API
- HTML, CSS, and JavaScript

## Project Structure

```text
chitty/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── scripts/
│   └── check.js
├── src/
│   ├── main/
│   ├── renderer/
│   ├── services/
│   └── shared/
├── .env.example
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- An OpenAI API key

### Installation

```bash
npm install
cp .env.example .env
```

Set your environment variables in `.env`:

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

### Run Locally

```bash
npm start
```

### Validate the Project

```bash
npm run check
npm run build
```

## Platform Notes

### macOS

- Requires Screen Recording permission for screenshot capture
- App signing and notarization are separate release steps

### Windows

- Global shortcut support depends on the active desktop session
- Packaging is configured through `electron-builder`

### Linux

- Some desktop environments can affect global shortcut behavior
- Packaging targets are configured for `AppImage` and `deb`

## Architecture

### Main Process

Handles application lifecycle, window creation, IPC routing, global shortcuts, screenshot orchestration, and local history persistence.

### Renderer

Contains the overlay interface and selection UI, including response rendering, history display, and interaction controls.

### Services

Encapsulates OCR and OpenAI integrations so provider logic remains isolated from the Electron shell.

### Shared

Holds small cross-cutting utilities such as prompt classification.

## Security and Permissions

- Chitty uses official Electron and operating system APIs only
- No attempt is made to bypass platform security restrictions
- API keys are loaded from local environment variables
- Sensitive data should not be committed to the repository

## Roadmap

- Better syntax highlighting for code answers
- Richer response formatting
- Exportable conversation history
- Custom shortcuts and user settings
- Improved multi-monitor capture support
- Signed production releases for all supported platforms

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).
