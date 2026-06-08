import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const outputDir = join(process.cwd(), "chrome-extension", "store-assets");
const outputPath = join(outputDir, "marquee-promo-tile-1400x560.png");
const iconPath = join(outputDir, "store-icon-128.png");

mkdirSync(outputDir, { recursive: true });

const icon = readFileSync(iconPath).toString("base64");

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        width: 1400px;
        height: 560px;
        overflow: hidden;
        background: #eef7ff;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .tile {
        position: relative;
        width: 1400px;
        height: 560px;
        overflow: hidden;
        color: white;
        background:
          radial-gradient(circle at 14% 12%, rgb(255 255 255 / 0.28), transparent 28%),
          radial-gradient(circle at 90% 88%, rgb(15 23 42 / 0.28), transparent 31%),
          linear-gradient(135deg, #1d4ed8 0%, #2563eb 45%, #14b8a6 100%);
      }

      .grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgb(255 255 255 / 0.1) 1px, transparent 1px);
        background-size: 44px 44px;
        mask-image: linear-gradient(90deg, transparent, black 10%, black 82%, transparent);
      }

      .orb-a,
      .orb-b {
        position: absolute;
        border-radius: 999px;
        pointer-events: none;
      }

      .orb-a {
        top: -210px;
        left: -120px;
        width: 620px;
        height: 620px;
        background: rgb(255 255 255 / 0.14);
      }

      .orb-b {
        right: -160px;
        bottom: -250px;
        width: 620px;
        height: 620px;
        background: rgb(15 23 42 / 0.16);
      }

      .content {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: 380px 1fr;
        align-items: center;
        gap: 72px;
        height: 100%;
        padding: 76px 108px;
      }

      .icon-stage {
        position: relative;
        display: flex;
        width: 330px;
        height: 330px;
        align-items: center;
        justify-content: center;
        border-radius: 72px;
        background: rgb(255 255 255 / 0.16);
        box-shadow:
          0 42px 110px rgb(15 23 42 / 0.32),
          inset 0 1px 0 rgb(255 255 255 / 0.42);
      }

      .icon-stage::before {
        content: "";
        position: absolute;
        inset: 38px;
        border-radius: 48px;
        background: rgb(255 255 255 / 0.12);
      }

      .icon {
        position: relative;
        width: 230px;
        height: 230px;
        border-radius: 48px;
        box-shadow: 0 34px 80px rgb(15 23 42 / 0.35);
      }

      .copy {
        max-width: 760px;
      }

      .eyebrow {
        display: inline-flex;
        height: 40px;
        align-items: center;
        padding: 0 18px;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.18);
        font-size: 16px;
        font-weight: 750;
      }

      .title {
        margin: 26px 0 18px;
        font-size: 82px;
        font-weight: 880;
        line-height: 0.96;
        letter-spacing: 0;
      }

      .sub {
        max-width: 680px;
        margin: 0;
        color: rgb(255 255 255 / 0.92);
        font-size: 31px;
        font-weight: 650;
        line-height: 1.23;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 34px;
      }

      .chip {
        display: flex;
        height: 42px;
        align-items: center;
        padding: 0 18px;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.16);
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.16);
        font-size: 16px;
        font-weight: 760;
      }
    </style>
  </head>
  <body>
    <main class="tile">
      <div class="grid"></div>
      <div class="orb-a"></div>
      <div class="orb-b"></div>
      <section class="content">
        <div class="icon-stage">
          <img class="icon" src="data:image/png;base64,${icon}" alt="" />
        </div>
        <div class="copy">
          <div class="eyebrow">Chrome Extension</div>
          <h1 class="title">FreePDFEditor</h1>
          <p class="sub">Edit, annotate, merge, split, and download PDFs locally in Chrome.</p>
          <div class="chips">
            <span class="chip">No signup</span>
            <span class="chip">No watermark</span>
            <span class="chip">Private by design</span>
          </div>
        </div>
      </section>
    </main>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 560 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: outputPath, omitBackground: false });
await browser.close();
