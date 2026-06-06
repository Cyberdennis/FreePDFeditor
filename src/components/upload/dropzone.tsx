"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import type { Accept } from "react-dropzone";
import { FileUp, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { formatBytes, cn } from "@/lib/utils";

type UploadDropzoneProps = {
  mode?: "pdf" | "any";
  onFiles?: (files: File[]) => void;
  className?: string;
};

const pdfAccept: Accept = { "application/pdf": [".pdf"] };
const anyAccept: Accept = {
  "application/pdf": [".pdf"],
  "image/*": [".jpg", ".jpeg", ".png", ".webp"],
  "text/plain": [".txt"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"]
};

export function UploadDropzone({ mode = "pdf", onFiles, className }: UploadDropzoneProps) {
  const router = useRouter();
  const [activeFile, setActiveFile] = useState<File | null>(null);

  const accept = useMemo<Accept>(() => (mode === "pdf" ? pdfAccept : anyAccept), [mode]);

  const onDrop = useCallback(
    (files: File[]) => {
      const oversized = files.find((file) => file.size > MAX_UPLOAD_BYTES);
      if (oversized) {
        toast.error(`${oversized.name} is larger than ${formatBytes(MAX_UPLOAD_BYTES)}.`);
        return;
      }
      if (!files.length) return;
      setActiveFile(files[0]);
      onFiles?.(files);
      if (!onFiles && mode === "pdf") {
        sessionStorage.setItem("freepdfeditor-autoload", "1");
        window.__FREE_PDF_EDITOR_FILE__ = files[0];
        router.push("/editor");
      }
    },
    [mode, onFiles, router]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    maxSize: MAX_UPLOAD_BYTES,
    multiple: mode !== "pdf",
    onDrop
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group flex cursor-pointer flex-col items-center justify-center gap-5 rounded-lg border border-dashed bg-background p-8 text-center outline-none transition-colors hover:border-primary/50 hover:bg-secondary/40 focus-visible:ring-2 focus-visible:ring-ring sm:p-12",
        isDragActive && "border-primary bg-secondary",
        className
      )}
      aria-label="Upload files"
    >
      <input {...getInputProps()} aria-label="Choose file" />
      <div className="flex size-14 items-center justify-center rounded-lg border bg-secondary">
        <FileUp className="size-6 text-primary" />
      </div>
      <div className="flex max-w-lg flex-col gap-2">
        <p className="text-xl font-semibold tracking-normal">
          {isDragActive ? "Drop your file here" : "Drop a PDF here, or choose a file"}
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Files are processed temporarily, never used for tracking, and can be downloaded without
          creating an account.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5" />
          Private by design
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" />
          No watermark
        </span>
        <span>Up to {formatBytes(MAX_UPLOAD_BYTES)}</span>
      </div>
      {activeFile ? <p className="text-xs text-muted-foreground">Selected: {activeFile.name}</p> : null}
    </div>
  );
}

declare global {
  interface Window {
    __FREE_PDF_EDITOR_FILE__?: File;
  }
}
