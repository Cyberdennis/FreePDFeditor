"use client";

import { useCallback, useState } from "react";
import { Download, FileText, Image as ImageIcon, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UploadDropzone } from "@/components/upload/dropzone";
import { FROM_PDF_FORMATS, TO_PDF_FORMATS } from "@/lib/constants";
import { imagesToPdf, textToPdf } from "@/lib/pdf/export";
import { pdfToImages, pdfToText } from "@/lib/pdf/convert";
import { safeFileName } from "@/lib/utils";
import { toArrayBuffer } from "@/lib/binary";

type ConversionMode = "to-pdf" | "from-pdf";

const officeFormats = new Set(["docx", "doc", "pptx", "ppt", "xlsx", "xls", "rtf", "odt", "ods", "odp"]);
const imageFormats = new Set(["jpg", "jpeg", "png", "webp"]);

export function ConverterWorkspace() {
  const [mode, setMode] = useState<ConversionMode>("to-pdf");
  const [format, setFormat] = useState("docx");
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("Waiting for upload");
  const [progress, setProgress] = useState(0);
  const [download, setDownload] = useState<{ url: string; name: string } | null>(null);

  const onFiles = useCallback((selected: File[]) => {
    setFiles(selected);
    setDownload(null);
    setProgress(15);
    setStatus(`${selected.length} file${selected.length === 1 ? "" : "s"} selected`);
  }, []);

  const createDownload = useCallback((blob: Blob, name: string) => {
    if (download) URL.revokeObjectURL(download.url);
    setDownload({ url: URL.createObjectURL(blob), name });
    setProgress(100);
    setStatus("Ready to download");
  }, [download]);

  const convert = useCallback(async () => {
    const primary = files[0];
    if (!primary) {
      toast.error("Choose a file first.");
      return;
    }
    setProgress(35);
    setStatus("Converting...");

    try {
      if (mode === "to-pdf") {
        const extension = primary.name.split(".").pop()?.toLowerCase() ?? "";
        if (primary.type === "text/plain" || extension === "txt") {
          const bytes = await textToPdf(primary);
          createDownload(new Blob([toArrayBuffer(bytes)], { type: "application/pdf" }), `${safeFileName(primary.name)}.pdf`);
          return;
        }
        if (imageFormats.has(extension)) {
          const bytes = await imagesToPdf(files);
          createDownload(new Blob([toArrayBuffer(bytes)], { type: "application/pdf" }), `${safeFileName(primary.name)}.pdf`);
          return;
        }
        if (officeFormats.has(extension)) {
          const formData = new FormData();
          formData.append("file", primary);
          formData.append("target", "pdf");
          const response = await fetch("/api/convert", { method: "POST", body: formData });
          if (!response.ok) {
            const error = (await response.json()) as { error?: string };
            throw new Error(error.error ?? "Server conversion failed.");
          }
          createDownload(await response.blob(), `${safeFileName(primary.name)}.pdf`);
          return;
        }
        throw new Error("Unsupported source format.");
      }

      const buffer = await primary.arrayBuffer();
      if (format === "txt" || format === "docx") {
        const text = await pdfToText(buffer);
        const blob = new Blob([text], {
          type:
            format === "docx"
              ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              : "text/plain"
        });
        createDownload(blob, `${safeFileName(primary.name)}.${format === "docx" ? "txt" : "txt"}`);
        return;
      }
      if (format === "jpg" || format === "png") {
        const images = await pdfToImages(buffer, format === "png" ? "image/png" : "image/jpeg");
        createDownload(images[0], `${safeFileName(primary.name)}-page-1.${format}`);
        return;
      }
    } catch (error) {
      setProgress(0);
      setStatus("Conversion failed");
      toast.error(error instanceof Error ? error.message : "Conversion failed");
    }
  }, [createDownload, files, format, mode]);

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-normal">PDF converter</h1>
          <p className="text-muted-foreground">
            Convert images and text in the browser, and route Office formats through temporary server
            processing when LibreOffice is installed.
          </p>
        </div>
        <Tabs
          value={mode}
          onValueChange={(value) => {
            const next = value as ConversionMode;
            setMode(next);
            setFormat(next === "to-pdf" ? "docx" : "txt");
          }}
        >
          <TabsList>
            <TabsTrigger value="to-pdf">Convert to PDF</TabsTrigger>
            <TabsTrigger value="from-pdf">Convert from PDF</TabsTrigger>
          </TabsList>
          <TabsContent value="to-pdf" className="mt-6">
            <FormatGrid formats={TO_PDF_FORMATS} active={format} onSelect={setFormat} />
          </TabsContent>
          <TabsContent value="from-pdf" className="mt-6">
            <FormatGrid formats={FROM_PDF_FORMATS} active={format} onSelect={setFormat} />
          </TabsContent>
        </Tabs>
      </section>

      <section className="flex flex-col gap-4">
        <UploadDropzone mode="any" onFiles={onFiles} />
        <Card>
          <CardHeader>
            <CardTitle>Conversion status</CardTitle>
            <CardDescription>{status}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress value={progress} />
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={convert} disabled={!files.length} data-testid="convert-file">
                <RefreshCw data-icon="inline-start" />
                Convert
              </Button>
              {download ? (
                <Button asChild variant="outline" data-testid="download-conversion">
                  <a href={download.url} download={download.name}>
                    <Download data-icon="inline-start" />
                    Download
                  </a>
                </Button>
              ) : null}
            </div>
            {files.length ? (
              <div className="rounded-lg border p-4 text-sm">
                <p className="font-medium">{files[0].name}</p>
                <p className="mt-1 text-muted-foreground">
                  Target: {mode === "to-pdf" ? "PDF" : format.toUpperCase()}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function FormatGrid({
  formats,
  active,
  onSelect
}: {
  formats: readonly string[];
  active: string;
  onSelect: (format: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {formats.map((item) => (
        <button
          key={item}
          type="button"
          className={`flex items-center justify-between rounded-lg border p-3 text-left text-sm transition-colors ${
            active === item ? "border-primary bg-secondary" : "hover:border-primary/40"
          }`}
          onClick={() => onSelect(item)}
        >
          <span className="flex items-center gap-2 font-medium">
            {item === "jpg" || item === "png" || item === "webp" ? (
              <ImageIcon className="size-4" />
            ) : (
              <FileText className="size-4" />
            )}
            {item.toUpperCase()}
          </span>
          {active === item ? <Badge variant="accent">Selected</Badge> : null}
        </button>
      ))}
    </div>
  );
}
