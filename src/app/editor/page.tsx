import { SiteHeader } from "@/components/site/header";
import { EditorWorkspace } from "@/components/editor/editor-workspace";

export const metadata = {
  title: "PDF Editor",
  description: "Edit PDF online for free with no signup or watermark."
};

export default function EditorPage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <EditorWorkspace />
    </main>
  );
}
