import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export const metadata = {
  title: "Privacy",
  description: "FreePDFEditor privacy-first processing policy."
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-20 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-semibold tracking-normal">Privacy</h1>
        <p className="text-lg leading-8 text-muted-foreground">
          FreePDFEditor is designed without accounts, analytics, advertising trackers, or permanent
          file storage. Browser-based edits remain in your session. Server conversions use temporary
          files only for processing and should be deployed with scheduled cleanup enabled.
        </p>
        <div className="grid gap-4 text-sm text-muted-foreground">
          <p>No login, signup, user profiles, or usage tracking.</p>
          <p>No watermark or forced account creation before downloads.</p>
          <p>Uploaded files are not used to train models or build behavioral profiles.</p>
          <p>Temporary processing directories should be mounted on ephemeral storage in production.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
