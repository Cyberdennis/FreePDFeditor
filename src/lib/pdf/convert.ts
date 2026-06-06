import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function pdfToText(buffer: ArrayBuffer) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  const pdfDocument = await pdfjs.getDocument({ data: buffer }).promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    const page = await pdfDocument.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    pages.push(text);
  }

  return pages.join("\n\n");
}

export async function pdfToImages(buffer: ArrayBuffer, type: "image/png" | "image/jpeg") {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  const pdfDocument = await pdfjs.getDocument({ data: buffer }).promise;
  const images: Blob[] = [];

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    const page = await pdfDocument.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) continue;
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("Image export failed"))), type);
    });
    images.push(blob);
  }

  return images;
}

export async function pdfToDocxPlaceholder(buffer: ArrayBuffer) {
  const text = await pdfToText(buffer);
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([612, 792]);
  page.drawText("DOCX export requires the server conversion engine.", {
    x: 48,
    y: 740,
    size: 14,
    font,
    color: rgb(0.1, 0.1, 0.1)
  });
  page.drawText(text.slice(0, 3000), { x: 48, y: 704, size: 10, font, maxWidth: 520 });
  return pdf.save();
}
