import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t bg-secondary/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p>FreePDFEditor. Private PDF tools with no signup and no watermark.</p>
        <nav className="flex flex-wrap gap-5" aria-label="Footer navigation">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/editor" className="hover:text-foreground">
            Editor
          </Link>
          <Link href="/converter" className="hover:text-foreground">
            Converter
          </Link>
          <a href="https://github.com" className="hover:text-foreground">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
