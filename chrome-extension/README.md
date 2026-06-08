# FreePDFEditor Chrome Extension

This folder contains the standalone Chrome extension wrapper for the FreePDFEditor web editor.

## Build

From the project root:

```bash
npm run extension:build
```

The loadable extension is written to:

```text
dist/freepdfeditor-chrome-extension
```

## Load In Chrome

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click Load unpacked.
4. Select `dist/freepdfeditor-chrome-extension`.

The extension popup opens the full editor in a tab. PDF editing, annotations, page numbers, splitting, merging, and downloads run locally in the browser.

The extension does not request Chrome permissions, does not use host permissions, and does not transmit PDF files off-device.
