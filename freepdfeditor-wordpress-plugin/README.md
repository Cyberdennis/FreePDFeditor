# FreePDFEditor WordPress Plugin

FreePDFEditor is a standalone WordPress plugin from Hans Robotics that embeds a browser-based PDF editor on any WordPress page.

## Features

- Upload and preview PDF files in the browser
- Add text, signatures, comments, highlights, shapes, drawings, and images
- Rotate, delete, move, split, and merge PDF pages
- Add page numbers
- Download edited PDFs
- Runs locally in the visitor's browser
- No external APIs, services, themes, or WordPress plugin dependencies

## Install

1. Build or download `dist/freepdfeditor-wordpress-plugin.zip`.
2. In WordPress, go to Plugins > Add New > Upload Plugin.
3. Upload the ZIP and activate it.
4. Add this shortcode to any page:

```text
[freepdfeditor]
```

Optional height:

```text
[freepdfeditor height="1000px"]
```

## Privacy

PDF files are processed locally in the browser. The plugin does not upload PDFs to external APIs or third-party services.

## Development

This repository includes the packaged plugin in `plugin/freepdfeditor`.

```bash
npm run build
npm run package
```
