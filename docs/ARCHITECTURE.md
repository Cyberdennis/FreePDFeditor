# FreePDFEditor Architecture

## Frontend

FreePDFEditor uses the Next.js App Router with TypeScript strict mode. Public pages live in
`src/app`, reusable UI primitives live in `src/components/ui`, and product workflows live in
feature folders such as `src/components/editor` and `src/components/converter`.

The editor is a client-side workspace so PDF rendering and user interactions remain fast and
private. Zustand stores the active file, page order, rotations, deleted pages, annotations, undo
history, redo history, and zoom. PDF.js renders previews. `pdf-lib` creates final downloadable PDFs.

## Backend

The backend is intentionally small. API routes are used only where browser APIs are insufficient.
`src/app/api/convert/route.ts` accepts a single temporary file, converts Office or OpenDocument
formats to PDF through LibreOffice when installed, streams the PDF response, and deletes the
temporary directory in a `finally` block.

No database, authentication, analytics, or permanent file storage is required.

## PDF Processing Pipeline

1. The user uploads a PDF in the browser.
2. PDF.js renders pages into canvases for preview.
3. User edits are stored as annotations and page metadata.
4. On download, `pdf-lib` copies original pages into a new PDF.
5. Page ordering, deletion, and rotation are applied.
6. Text, signatures, drawings, highlights, underlines, shapes, comments, and images are layered on
   top.
7. The browser downloads the generated file immediately.

This preserves original page dimensions and source PDF page quality while keeping editing operations
non-destructive.

## Conversion Pipeline

Browser conversion:

- TXT to PDF through `pdf-lib`.
- JPG, PNG, and WEBP to PDF through embedded image pages.
- PDF to TXT through PDF.js text extraction.
- PDF to JPG or PNG through PDF.js canvas rendering.

Server conversion:

- DOC, DOCX, PPT, PPTX, XLS, XLSX, RTF, ODT, ODS, and ODP to PDF through LibreOffice.
- Files are written to an ephemeral temp folder and removed after response streaming.

## Privacy Model

The app has no user accounts, no tracking scripts, and no database. Browser editing avoids server
uploads entirely after the initial file selection. Server conversion uses temporary local processing
only and sends `Cache-Control: no-store`.
