"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import {
  BringToFront,
  ChevronDown,
  ChevronUp,
  Download,
  Eraser,
  FilePlus2,
  Highlighter,
  Image,
  MessageSquare,
  Minus,
  MousePointer2,
  PenLine,
  Plus,
  Redo2,
  RotateCw,
  Scissors,
  Shapes,
  Signature,
  TextCursorInput,
  Trash2,
  Undo2
} from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { UploadDropzone } from "@/components/upload/dropzone";
import { exportEditedPdf, addPageNumbers, mergePdfs, splitPdf } from "@/lib/pdf/export";
import { useEditorStore } from "@/lib/pdf/editor-store";
import type { EditorTool, PdfAnnotation } from "@/lib/pdf/types";
import { cn, safeFileName } from "@/lib/utils";
import { PdfRenderer } from "./pdf-renderer";
import { toArrayBuffer } from "@/lib/binary";

const tools: Array<{ id: EditorTool; label: string; icon: ComponentType<{ className?: string }> }> = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "text", label: "Text", icon: TextCursorInput },
  { id: "draw", label: "Draw", icon: PenLine },
  { id: "shape", label: "Shape", icon: Shapes },
  { id: "signature", label: "Signature", icon: Signature },
  { id: "highlight", label: "Highlight", icon: Highlighter },
  { id: "underline", label: "Underline", icon: Eraser },
  { id: "comment", label: "Comment", icon: MessageSquare },
  { id: "image", label: "Image", icon: Image }
];

export function EditorWorkspace() {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mergeInputRef = useRef<HTMLInputElement>(null);
  const {
    file,
    fileBuffer,
    pages,
    annotations,
    selectedTool,
    zoom,
    history,
    future,
    setFile,
    setTool,
    setZoom,
    addAnnotation,
    rotatePage,
    deletePage,
    movePage,
    undo,
    redo
  } = useEditorStore();
  const [color, setColor] = useState("#2563eb");
  const [fontSize, setFontSize] = useState(18);
  const [exporting, setExporting] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);

  const loadPdf = useCallback(
    async (selected: File) => {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer);
      setFile(selected, buffer, doc.getPageCount());
      toast.success(`${selected.name} loaded`);
    },
    [setFile]
  );

  const onFiles = useCallback(
    (files: File[]) => {
      const selected = files[0];
      if (selected) void loadPdf(selected);
    },
    [loadPdf]
  );

  useEffect(() => {
    const pending = window.__FREE_PDF_EDITOR_FILE__;
    if (pending) {
      void loadPdf(pending);
      window.__FREE_PDF_EDITOR_FILE__ = undefined;
    }
  }, [loadPdf]);

  const handleCanvasClick = useCallback(
    (pageIndex: number, x: number, y: number) => {
      if (selectedTool === "select") return;

      const base = { id: crypto.randomUUID(), pageIndex, x, y };
      let annotation: PdfAnnotation | null = null;

      if (selectedTool === "text") {
        annotation = { ...base, type: "text", text: "New text", fontSize, color };
      }
      if (selectedTool === "comment") {
        annotation = { ...base, type: "comment", text: "Comment", fontSize: 12, color: "#111827" };
      }
      if (selectedTool === "signature") {
        annotation = { ...base, type: "signature", text: "Signature", fontSize: 28, color };
      }
      if (selectedTool === "shape" || selectedTool === "highlight" || selectedTool === "underline") {
        annotation = {
          ...base,
          type: selectedTool,
          width: selectedTool === "underline" ? 160 : 180,
          height: selectedTool === "underline" ? 8 : 54,
          color: selectedTool === "highlight" ? "#facc15" : color,
          opacity: selectedTool === "highlight" ? 0.28 : 1
        };
      }
      if (selectedTool === "draw") {
        annotation = {
          ...base,
          type: "draw",
          points: [
            { x, y },
            { x: x + 22, y: y + 12 },
            { x: x + 58, y: y - 10 },
            { x: x + 92, y: y + 4 }
          ],
          color,
          strokeWidth: 2
        };
      }
      if (selectedTool === "image") {
        if (!pendingImage) {
          imageInputRef.current?.click();
          toast.message("Choose an image, then click the page where it should appear.");
          return;
        }
        annotation = { ...base, type: "image", dataUrl: pendingImage, width: 180, height: 120 };
        setPendingImage(null);
      }

      if (annotation) addAnnotation(annotation);
    },
    [addAnnotation, color, fontSize, pendingImage, selectedTool]
  );

  const downloadBytes = useCallback((bytes: Uint8Array, name: string) => {
    const blob = new Blob([toArrayBuffer(bytes)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!fileBuffer || !file) return;
    setExporting(true);
    try {
      const bytes = await exportEditedPdf(fileBuffer.slice(0), pages, annotations);
      downloadBytes(bytes, `${safeFileName(file.name)}-edited.pdf`);
      toast.success("Edited PDF downloaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }, [annotations, downloadBytes, file, fileBuffer, pages]);

  const handlePageNumbers = useCallback(async () => {
    if (!fileBuffer || !file) return;
    const bytes = await addPageNumbers(fileBuffer.slice(0));
    downloadBytes(bytes, `${safeFileName(file.name)}-numbered.pdf`);
  }, [downloadBytes, file, fileBuffer]);

  const handleSplit = useCallback(async () => {
    if (!fileBuffer || !file) return;
    const firstPage = pages.find((page) => !page.deleted);
    if (!firstPage) return;
    const bytes = await splitPdf(fileBuffer.slice(0), [firstPage.originalIndex + 1]);
    downloadBytes(bytes, `${safeFileName(file.name)}-page-${firstPage.originalIndex + 1}.pdf`);
  }, [downloadBytes, file, fileBuffer, pages]);

  const handleMergeFiles = useCallback(
    async (selectedFiles: FileList | null) => {
      if (!fileBuffer || !file || !selectedFiles?.length) return;
      const buffers = await Promise.all(Array.from(selectedFiles).map((selected) => selected.arrayBuffer()));
      const bytes = await mergePdfs([fileBuffer.slice(0), ...buffers]);
      downloadBytes(bytes, `${safeFileName(file.name)}-merged.pdf`);
      toast.success("Merged PDF downloaded");
    },
    [downloadBytes, file, fileBuffer]
  );

  const pageStats = useMemo(() => {
    const active = pages.filter((page) => !page.deleted).length;
    return `${active} page${active === 1 ? "" : "s"}`;
  }, [pages]);

  if (!file || !fileBuffer) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-12">
        <div className="w-full">
          <UploadDropzone onFiles={onFiles} />
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 bg-secondary/50 lg:grid-cols-[280px_1fr]">
        <aside className="border-r bg-background">
          <div className="flex items-center justify-between border-b p-4">
            <div>
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">{pageStats}</p>
            </div>
            <Button variant="outline" size="icon" onClick={() => window.location.reload()} aria-label="Upload another PDF">
              <FilePlus2 />
            </Button>
          </div>
          <div className="flex flex-col gap-3 p-4">
            {pages.map((page, index) => (
              <div
                key={page.id}
                className={cn("rounded-lg border bg-background p-3", page.deleted && "opacity-50")}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Page {page.originalIndex + 1}</span>
                  <span className="text-xs text-muted-foreground">#{index + 1}</span>
                </div>
                <div className="mb-3 aspect-[3/4] rounded-md border bg-secondary" />
                <div className="grid grid-cols-4 gap-1">
                  <Button variant="ghost" size="icon" onClick={() => movePage(page.id, -1)} aria-label="Move page up">
                    <ChevronUp />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => movePage(page.id, 1)} aria-label="Move page down">
                    <ChevronDown />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => rotatePage(page.id)} aria-label="Rotate page">
                    <RotateCw />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deletePage(page.id)} aria-label="Delete page">
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="flex min-w-0 flex-col">
          <div className="sticky top-16 z-30 flex flex-wrap items-center gap-2 border-b bg-background/95 p-3 backdrop-blur">
            {tools.map((tool) => (
              <Tooltip key={tool.id}>
                <TooltipTrigger asChild>
                  <Button
                    variant={selectedTool === tool.id ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setTool(tool.id)}
                    aria-label={tool.label}
                  >
                    <tool.icon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{tool.label}</TooltipContent>
              </Tooltip>
            ))}
            <Separator orientation="vertical" className="hidden h-8 sm:block" />
            <Input
              className="h-9 w-24"
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              aria-label="Annotation color"
            />
            <Input
              className="h-9 w-20"
              type="number"
              value={fontSize}
              min={8}
              max={72}
              onChange={(event) => setFontSize(Number(event.target.value))}
              aria-label="Font size"
            />
            <Separator orientation="vertical" className="hidden h-8 sm:block" />
            <Button variant="ghost" size="icon" onClick={undo} disabled={!history.length} aria-label="Undo">
              <Undo2 />
            </Button>
            <Button variant="ghost" size="icon" onClick={redo} disabled={!future.length} aria-label="Redo">
              <Redo2 />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setZoom(zoom - 0.1)} aria-label="Zoom out">
              <Minus />
            </Button>
            <span className="min-w-12 text-center text-xs font-medium">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="icon" onClick={() => setZoom(zoom + 0.1)} aria-label="Zoom in">
              <Plus />
            </Button>
            <Button variant="outline" size="sm" onClick={handlePageNumbers}>
              <BringToFront data-icon="inline-start" />
              Page numbers
            </Button>
            <Button variant="outline" size="sm" onClick={handleSplit}>
              <Scissors data-icon="inline-start" />
              Split first
            </Button>
            <Button variant="outline" size="sm" onClick={() => mergeInputRef.current?.click()}>
              <FilePlus2 data-icon="inline-start" />
              Merge
            </Button>
            <Button className="ml-auto" onClick={handleDownload} disabled={exporting} data-testid="download-pdf">
              <Download data-icon="inline-start" />
              {exporting ? "Preparing..." : "Download"}
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <PdfRenderer
              buffer={fileBuffer}
              pages={pages}
              annotations={annotations}
              zoom={zoom}
              onCanvasClick={handleCanvasClick}
            />
          </div>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={(event) => {
              const selected = event.target.files?.[0];
              if (!selected) return;
              const reader = new FileReader();
              reader.onload = () => setPendingImage(String(reader.result));
              reader.readAsDataURL(selected);
            }}
          />
          <input
            ref={mergeInputRef}
            type="file"
            accept="application/pdf"
            multiple
            className="sr-only"
            onChange={(event) => void handleMergeFiles(event.target.files)}
          />
        </section>
      </div>
    </TooltipProvider>
  );
}
