import { ConverterWorkspace } from "@/components/converter/converter-workspace";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export const metadata = {
  title: "PDF Converter",
  description: "Convert DOCX, PPTX, XLSX, TXT, JPG, PNG, WEBP and PDF files online."
};

export default function ConverterPage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <ConverterWorkspace />
      <SiteFooter />
    </main>
  );
}
