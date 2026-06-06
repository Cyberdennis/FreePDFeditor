import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { exportEditedPdf, mergePdfs, splitPdf, textToPdf } from "@/lib/pdf/export";
import type { PdfPageMeta } from "@/lib/pdf/types";
import { toArrayBuffer } from "@/lib/binary";

async function createPdf(pageCount = 1) {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    pdf.addPage([300, 400]);
  }
  return pdf.save();
}

describe("PDF export pipeline", () => {
  it("preserves pages and adds annotations", async () => {
    const source = await createPdf(2);
    const pages: PdfPageMeta[] = [
      { id: "one", originalIndex: 0, rotation: 0, deleted: false },
      { id: "two", originalIndex: 1, rotation: 0, deleted: false }
    ];

    const edited = await exportEditedPdf(toArrayBuffer(source), pages, [
      {
        id: "text",
        type: "text",
        pageIndex: 0,
        x: 32,
        y: 48,
        text: "Hello PDF",
        fontSize: 16,
        color: "#111827"
      }
    ]);

    const loaded = await PDFDocument.load(edited);
    expect(loaded.getPageCount()).toBe(2);
  });

  it("splits selected pages", async () => {
    const source = await createPdf(3);
    const split = await splitPdf(toArrayBuffer(source), [2]);
    const loaded = await PDFDocument.load(split);
    expect(loaded.getPageCount()).toBe(1);
  });

  it("merges multiple PDFs", async () => {
    const first = await createPdf(1);
    const second = await createPdf(2);
    const merged = await mergePdfs([toArrayBuffer(first), toArrayBuffer(second)]);
    const loaded = await PDFDocument.load(merged);
    expect(loaded.getPageCount()).toBe(3);
  });

  it("converts text files to PDF", async () => {
    const file = {
      name: "notes.txt",
      text: async () => "Line one\nLine two"
    } as File;
    const output = await textToPdf(file);
    const loaded = await PDFDocument.load(output);
    expect(loaded.getPageCount()).toBeGreaterThan(0);
  });
});
