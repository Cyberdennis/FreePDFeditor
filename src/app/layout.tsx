import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter"
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://freepdfeditor.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "FreePDFEditor - Edit PDF Online for Free",
    template: "%s | FreePDFEditor"
  },
  description:
    "Edit PDFs online for free with no signup, no watermark, and privacy-first local processing.",
  keywords: [
    "Free PDF editor",
    "Edit PDF online",
    "PDF converter",
    "DOCX to PDF",
    "PDF tools"
  ],
  openGraph: {
    title: "FreePDFEditor - Free Online PDF Editor",
    description: "Edit, annotate, merge, split, and convert PDF files without signup.",
    url: appUrl,
    siteName: "FreePDFEditor",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "FreePDFEditor",
    description: "Free online PDF editor and converter. No signup. No watermark."
  },
  alternates: {
    canonical: appUrl
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
