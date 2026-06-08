import React from "react";
import { createRoot } from "react-dom/client";
import { FileText } from "lucide-react";
import { Toaster } from "sonner";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import "@/app/globals.css";
import "./wordpress.css";

function FreePDFEditorWordPressApp() {
  return (
    <main className="freepdfeditor-app min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold" aria-label="FreePDFEditor">
            <span className="flex size-8 items-center justify-center rounded-md bg-foreground text-background">
              <FileText className="size-4" />
            </span>
            FreePDFEditor
          </div>
          <span className="text-sm text-muted-foreground">PDF editor</span>
        </div>
      </header>
      <EditorWorkspace />
      <Toaster richColors position="top-right" />
    </main>
  );
}

for (const element of document.querySelectorAll<HTMLElement>("[data-freepdfeditor-root]")) {
  if (element.dataset.freepdfeditorMounted) continue;
  element.dataset.freepdfeditorMounted = "true";
  createRoot(element).render(
    <React.StrictMode>
      <FreePDFEditorWordPressApp />
    </React.StrictMode>
  );
}
