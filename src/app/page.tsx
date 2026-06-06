import Link from "next/link";
import { ArrowRight, Check, FileStack, Lock, PenLine, Scissors, ShieldCheck, Wand2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { UploadDropzone } from "@/components/upload/dropzone";

const features = [
  "Edit text and add new copy",
  "Annotate, draw, highlight, and sign",
  "Rotate, delete, reorder, merge, and split",
  "Download without signup or watermark"
];

const toolGroups = [
  {
    icon: PenLine,
    title: "PDF Editor",
    items: ["Add text", "Draw", "Shapes", "Signatures", "Comments"]
  },
  {
    icon: Wand2,
    title: "Convert to PDF",
    items: ["DOCX", "PPTX", "XLSX", "TXT", "JPG", "PNG", "WEBP"]
  },
  {
    icon: FileStack,
    title: "Convert from PDF",
    items: ["TXT", "JPG", "PNG", "DOCX-ready pipeline"]
  },
  {
    icon: Scissors,
    title: "Organize",
    items: ["Merge PDFs", "Split pages", "Page numbers", "Rotate"]
  }
];

const faqs = [
  {
    question: "Is FreePDFEditor really free?",
    answer: "Yes. There is no registration, watermark, or paywall for downloading edited files."
  },
  {
    question: "Are files stored permanently?",
    answer: "No. Browser edits happen locally, and server conversions use temporary processing only."
  },
  {
    question: "Can it edit existing PDF text?",
    answer:
      "When a PDF exposes selectable text, you can preserve the original page and layer corrections or replacements on top. Deep text-object rewriting depends on how the PDF was authored."
  },
  {
    question: "What is the file limit?",
    answer: "The app is designed for PDFs and documents up to 100 MB."
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
        <div className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-6">
            <h1 className="text-balance text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">
              Free online PDF editor
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Edit, annotate, organize, merge, split, and convert PDFs in a fast privacy-first
              workspace. No login. No watermark. Instant downloads.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/editor">
                Open editor
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/converter">Convert files</Link>
            </Button>
          </div>
          <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-2">
                <Check className="size-4 text-primary" />
                {feature}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <UploadDropzone />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border p-4">
              <ShieldCheck className="mb-3 size-5 text-primary" />
              <p className="font-medium">Private processing</p>
              <p className="mt-1 text-muted-foreground">No tracking or accounts.</p>
            </div>
            <div className="rounded-lg border p-4">
              <Lock className="mb-3 size-5 text-primary" />
              <p className="font-medium">Temporary files</p>
              <p className="mt-1 text-muted-foreground">No permanent storage.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-secondary/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3">
            <h2 className="text-3xl font-semibold tracking-normal">Everything expected from a modern PDF tool</h2>
            <p className="max-w-2xl text-muted-foreground">
              A complete editing workspace built around quality preservation and quick downloads.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {toolGroups.map((group) => (
              <Card key={group.title} className="rounded-lg">
                <CardHeader>
                  <group.icon className="size-5 text-primary" />
                  <CardTitle>{group.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <Badge key={item} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold tracking-normal">Tools for editing, conversion, and page control</h2>
          <p className="text-muted-foreground">
            The app uses browser-first PDF operations for edits and local temporary server processing for document conversion engines.
          </p>
          <Button asChild className="w-fit">
            <Link href="/converter">Open converter</Link>
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {["DOCX to PDF", "PDF to TXT", "JPG to PDF", "PDF to PNG", "Merge PDFs", "Split PDF"].map((tool) => (
            <Link
              key={tool}
              href="/converter"
              className="rounded-lg border p-4 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-secondary/50"
            >
              {tool}
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-semibold tracking-normal">FAQ</h2>
          <Accordion type="single" collapsible>
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
