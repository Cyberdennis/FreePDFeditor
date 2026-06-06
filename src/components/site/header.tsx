import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/editor", label: "Editor" },
  { href: "/converter", label: "Converter" },
  { href: "/#tools", label: "Tools" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/92 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold" aria-label="FreePDFEditor home">
          <span className="flex size-8 items-center justify-center rounded-md bg-foreground text-background">
            <FileText className="size-4" />
          </span>
          FreePDFEditor
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
        <Button asChild size="sm">
          <Link href="/editor">Start editing</Link>
        </Button>
      </div>
    </header>
  );
}
