import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type { PdfAnnotation, PdfPageMeta } from "./types";

const hexToRgb = (hex: string) => {
  const normalized = hex.replace("#", "");
  const bigint = Number.parseInt(normalized, 16);
  return rgb(((bigint >> 16) & 255) / 255, ((bigint >> 8) & 255) / 255, (bigint & 255) / 255);
};

const dataUrlToBytes = (dataUrl: string) => {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
};

export async function exportEditedPdf(
  original: ArrayBuffer,
  pages: PdfPageMeta[],
  annotations: PdfAnnotation[]
) {
  const source = await PDFDocument.load(original);
  const output = await PDFDocument.create();
  const font = await output.embedFont(StandardFonts.Helvetica);

  const activePages = pages.filter((page) => !page.deleted);
  for (const pageMeta of activePages) {
    const [copied] = await output.copyPages(source, [pageMeta.originalIndex]);
    copied.setRotation(degrees(pageMeta.rotation));
    output.addPage(copied);
  }

  const pageIndexMap = new Map(activePages.map((page, index) => [page.originalIndex, index]));

  for (const annotation of annotations) {
    const outputPageIndex = pageIndexMap.get(annotation.pageIndex);
    if (outputPageIndex === undefined) continue;

    const page = output.getPage(outputPageIndex);
    const { height } = page.getSize();
    const y = height - annotation.y;

    if (
      annotation.type === "text" ||
      annotation.type === "comment" ||
      annotation.type === "signature"
    ) {
      page.drawText(annotation.text, {
        x: annotation.x,
        y,
        size: annotation.fontSize,
        font,
        color: hexToRgb(annotation.color),
        maxWidth: page.getWidth() - annotation.x - 24
      });
    }

    if (annotation.type === "shape" || annotation.type === "highlight") {
      page.drawRectangle({
        x: annotation.x,
        y: y - annotation.height,
        width: annotation.width,
        height: annotation.height,
        borderColor: annotation.type === "shape" ? hexToRgb(annotation.color) : undefined,
        borderWidth: annotation.type === "shape" ? 1.5 : 0,
        color: annotation.type === "highlight" ? hexToRgb(annotation.color) : undefined,
        opacity: annotation.opacity ?? (annotation.type === "highlight" ? 0.28 : 0.08)
      });
    }

    if (annotation.type === "underline") {
      page.drawLine({
        start: { x: annotation.x, y: y - annotation.height },
        end: { x: annotation.x + annotation.width, y: y - annotation.height },
        thickness: 1.5,
        color: hexToRgb(annotation.color)
      });
    }

    if (annotation.type === "draw") {
      for (let index = 1; index < annotation.points.length; index += 1) {
        const start = annotation.points[index - 1];
        const end = annotation.points[index];
        page.drawLine({
          start: { x: start.x, y: height - start.y },
          end: { x: end.x, y: height - end.y },
          thickness: annotation.strokeWidth,
          color: hexToRgb(annotation.color)
        });
      }
    }

    if (annotation.type === "image") {
      const bytes = dataUrlToBytes(annotation.dataUrl);
      const image = annotation.dataUrl.includes("image/png")
        ? await output.embedPng(bytes)
        : await output.embedJpg(bytes);
      page.drawImage(image, {
        x: annotation.x,
        y: y - annotation.height,
        width: annotation.width,
        height: annotation.height
      });
    }
  }

  return output.save({ useObjectStreams: true });
}

export async function mergePdfs(files: ArrayBuffer[]) {
  const output = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(file);
    const copied = await output.copyPages(source, source.getPageIndices());
    copied.forEach((page) => output.addPage(page));
  }
  return output.save({ useObjectStreams: true });
}

export async function splitPdf(file: ArrayBuffer, pageNumbers: number[]) {
  const source = await PDFDocument.load(file);
  const output = await PDFDocument.create();
  const copied = await output.copyPages(
    source,
    pageNumbers.map((page) => page - 1)
  );
  copied.forEach((page) => output.addPage(page));
  return output.save({ useObjectStreams: true });
}

export async function addPageNumbers(file: ArrayBuffer) {
  const pdf = await PDFDocument.load(file);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();
  pages.forEach((page, index) => {
    const { width } = page.getSize();
    page.drawText(`${index + 1}`, {
      x: width / 2 - 4,
      y: 18,
      size: 10,
      font,
      color: rgb(0.35, 0.38, 0.43)
    });
  });
  return pdf.save({ useObjectStreams: true });
}

export async function imagesToPdf(files: File[]) {
  const pdf = await PDFDocument.create();
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const image =
      file.type === "image/png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const page = pdf.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }
  return pdf.save({ useObjectStreams: true });
}

export async function textToPdf(file: File) {
  const text =
    typeof file.text === "function"
      ? await file.text()
      : new TextDecoder().decode(await file.arrayBuffer());
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pageWidth = 612;
  const pageHeight = 792;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 56;

  const lines = text.split(/\r?\n/).flatMap((line) => line.match(/.{1,88}/g) ?? [""]);
  for (const line of lines) {
    if (y < 48) {
      page = pdf.addPage([pageWidth, pageHeight]);
      y = pageHeight - 56;
    }
    page.drawText(line, { x: 48, y, size: 11, font, color: rgb(0.07, 0.09, 0.13) });
    y -= 16;
  }
  return pdf.save({ useObjectStreams: true });
}
