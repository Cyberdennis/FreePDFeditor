"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { PdfAnnotation, PdfPageMeta } from "@/lib/pdf/types";
import { cn } from "@/lib/utils";

const pdfWorkerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

type PdfRendererProps = {
  buffer: ArrayBuffer;
  pages: PdfPageMeta[];
  annotations: PdfAnnotation[];
  zoom: number;
  onCanvasClick: (pageIndex: number, x: number, y: number) => void;
};

export function PdfRenderer({ buffer, pages, annotations, zoom, onCanvasClick }: PdfRendererProps) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;
      const loaded = await pdfjs.getDocument({ data: buffer.slice(0) }).promise;
      if (active) setPdf(loaded);
    }
    void load();
    return () => {
      active = false;
    };
  }, [buffer]);

  if (!pdf) {
    return (
      <div className="flex min-h-[520px] items-center justify-center text-sm text-muted-foreground">
        Loading PDF preview...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 p-4 sm:p-8" data-testid="pdf-canvas">
      {pages
        .filter((page) => !page.deleted)
        .map((page) => (
          <PdfPageCanvas
            key={page.id}
            pdf={pdf}
            page={page}
            zoom={zoom}
            annotations={annotations.filter((annotation) => annotation.pageIndex === page.originalIndex)}
            onCanvasClick={onCanvasClick}
          />
        ))}
    </div>
  );
}

type PageProps = {
  pdf: PDFDocumentProxy;
  page: PdfPageMeta;
  zoom: number;
  annotations: PdfAnnotation[];
  onCanvasClick: (pageIndex: number, x: number, y: number) => void;
};

function PdfPageCanvas({ pdf, page, zoom, annotations, onCanvasClick }: PageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 612, height: 792 });

  useEffect(() => {
    let active = true;
    async function render() {
      const pdfPage = await pdf.getPage(page.originalIndex + 1);
      const viewport = pdfPage.getViewport({ scale: zoom, rotation: page.rotation });
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context || !active) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setSize({ width: viewport.width, height: viewport.height });
      await pdfPage.render({ canvasContext: context, viewport }).promise;
    }
    void render();
    return () => {
      active = false;
    };
  }, [pdf, page.originalIndex, page.rotation, zoom]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      onCanvasClick(page.originalIndex, (event.clientX - rect.left) / zoom, (event.clientY - rect.top) / zoom);
    },
    [onCanvasClick, page.originalIndex, zoom]
  );

  return (
    <div
      className="relative overflow-hidden bg-white pdf-page-shadow"
      style={{ width: size.width, minHeight: size.height }}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`PDF page ${page.originalIndex + 1}`}
    >
      <canvas ref={canvasRef} className="block max-w-none" />
      <div className="absolute inset-0">
        {annotations.map((annotation) => (
          <AnnotationOverlay key={annotation.id} annotation={annotation} zoom={zoom} />
        ))}
      </div>
    </div>
  );
}

function AnnotationOverlay({ annotation, zoom }: { annotation: PdfAnnotation; zoom: number }) {
  const style = {
    left: annotation.x * zoom,
    top: annotation.y * zoom
  };

  if (annotation.type === "text" || annotation.type === "comment" || annotation.type === "signature") {
    return (
      <div
        className={cn(
          "absolute min-w-20 rounded-sm px-1 leading-tight",
          annotation.type === "comment" && "bg-accent"
        )}
        style={{
          ...style,
          color: annotation.color,
          fontSize: annotation.fontSize * zoom
        }}
      >
        {annotation.text}
      </div>
    );
  }

  if (annotation.type === "draw") {
    const points = annotation.points.map((point) => `${point.x * zoom},${point.y * zoom}`).join(" ");
    return (
      <svg className="absolute inset-0 size-full overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke={annotation.color}
          strokeWidth={annotation.strokeWidth * zoom}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (annotation.type === "image") {
    return (
      <img
        alt="Inserted PDF annotation"
        className="absolute object-contain"
        src={annotation.dataUrl}
        style={{ ...style, width: annotation.width * zoom, height: annotation.height * zoom }}
      />
    );
  }

  if (annotation.type === "shape" || annotation.type === "highlight" || annotation.type === "underline") {
    return (
      <div
        className={cn("absolute border", annotation.type === "highlight" && "border-transparent")}
        style={{
          ...style,
          width: annotation.width * zoom,
          height: annotation.height * zoom,
          borderColor: annotation.color,
          backgroundColor: annotation.type === "highlight" ? annotation.color : "transparent",
          opacity: annotation.opacity ?? (annotation.type === "highlight" ? 0.28 : 1)
        }}
      />
    );
  }

  return null;
}
