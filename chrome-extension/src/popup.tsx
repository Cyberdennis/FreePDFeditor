import React from "react";
import { createRoot } from "react-dom/client";
import { ExternalLink, FileText } from "lucide-react";
import "@/app/globals.css";

function openEditor() {
  const url = chrome.runtime.getURL("index.html");
  window.open(url, "_blank", "noopener,noreferrer");
}

function Popup() {
  return (
    <main className="w-72 bg-background p-4 text-foreground">
      <div className="mb-4 flex items-center gap-2 font-semibold">
        <span className="flex size-8 items-center justify-center rounded-md bg-foreground text-background">
          <FileText className="size-4" />
        </span>
        FreePDFEditor
      </div>
      <p className="mb-4 text-sm leading-6 text-muted-foreground">
        Open the full editor in a tab to upload, annotate, merge, split, and download PDFs locally.
      </p>
      <button
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        type="button"
        onClick={openEditor}
      >
        <ExternalLink className="size-4" />
        Open editor
      </button>
    </main>
  );
}

createRoot(document.getElementById("popup-root")!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);
