# FreePDFEditor

FreePDFEditor is a production-ready, privacy-first online PDF editor and converter. It has no login,
no signup, no analytics, no watermark, and no forced account creation before downloads.

## Features

- Upload and preview PDF pages.
- Add text, comments, signatures, shapes, drawings, highlights, underlines, and images.
- Rotate, delete, reorder, split, merge, and add page numbers.
- Export edited PDFs while preserving original page dimensions and page quality.
- Convert TXT, JPG, PNG, and WEBP to PDF in the browser.
- Convert PDF to TXT, JPG, and PNG in the browser.
- Convert DOC, DOCX, PPT, PPTX, XLS, XLSX, RTF, ODT, ODS, and ODP to PDF through LibreOffice when installed.
- SEO metadata, Open Graph tags, Twitter cards, robots.txt, sitemap.xml, Docker support, Vitest, and Playwright tests.

## Tech Stack

- Next.js, TypeScript, Tailwind CSS, shadcn-style UI primitives
- Framer Motion, Lucide Icons, Zustand, react-dropzone
- PDF.js and pdf-lib
- Next.js API routes and Node.js
- Vitest and Playwright

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Development

```bash
npm run typecheck
npm run test
npm run e2e
npm run build
```

Office document conversion requires LibreOffice:

```bash
brew install --cask libreoffice
```

Linux containers can install it with the distribution package manager, for example
`apk add libreoffice` or `apt-get install libreoffice`.

## Deployment

### Vercel

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Set `NEXT_PUBLIC_APP_URL` to your production URL.
4. Deploy.

Vercel serverless functions may not include LibreOffice by default. Browser conversions and PDF
editing work normally; Office conversion should be deployed on a container host when required.

### Railway

1. Create a Railway project from the GitHub repository.
2. Use the Dockerfile build.
3. Set `NEXT_PUBLIC_APP_URL`.
4. Deploy.

### Render

1. Create a Web Service from the repository.
2. Select Docker runtime.
3. Set port `3000`.
4. Add environment variables from `.env.example`.

### Fly.io

```bash
fly launch
fly deploy
```

Use Docker deployment and add LibreOffice to the image if Office conversion is required.

### VPS With Docker

```bash
docker compose up --build -d
```

Serve behind Caddy, Nginx, or Traefik with HTTPS.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Privacy

FreePDFEditor does not include analytics, accounts, or permanent storage. Browser edits remain local.
Server conversions use temporary folders and delete them immediately after processing.

## GitHub Release

After pushing:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Then create the GitHub release from the tag.
