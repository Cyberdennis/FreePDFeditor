import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const outputDir = join(process.cwd(), "chrome-extension", "store-assets");
const outputPath = join(outputDir, "small-promo-tile-440x280.png");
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
        width: 440px;
        height: 280px;
        overflow: hidden;
        background: #eef7ff;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .tile {
        position: relative;
        width: 440px;
        height: 280px;
        overflow: hidden;
        color: white;
        background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 42%, #14b8a6 100%);
      }

      .tile::before {
        content: "";
        position: absolute;
        inset: -90px 160px 80px -70px;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.22);
      }

      .tile::after {
        content: "";
        position: absolute;
        right: -86px;
        bottom: -110px;
        width: 260px;
        height: 260px;
        border-radius: 999px;
        background: rgb(15 23 42 / 0.18);
      }

      .grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgb(255 255 255 / 0.1) 1px, transparent 1px);
        background-size: 28px 28px;
        mask-image: linear-gradient(90deg, transparent, black 12%, black 70%, transparent);
      }

      .content {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 24px;
        height: 100%;
        padding: 34px;
      }

      .icon-wrap {
        display: flex;
        width: 132px;
        height: 132px;
        align-items: center;
        justify-content: center;
        border-radius: 30px;
        background: rgb(255 255 255 / 0.18);
        box-shadow:
          0 24px 60px rgb(15 23 42 / 0.28),
          inset 0 1px 0 rgb(255 255 255 / 0.45);
      }

      img {
        width: 104px;
        height: 104px;
        border-radius: 22px;
        box-shadow: 0 18px 36px rgb(15 23 42 / 0.28);
      }

      .copy {
        max-width: 220px;
      }

      .eyebrow {
        display: inline-flex;
        height: 26px;
        align-items: center;
        padding: 0 10px;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.18);
        font-size: 12px;
        font-weight: 700;
      }

      .title {
        margin: 13px 0 8px;
        font-size: 34px;
        font-weight: 850;
        line-height: 1.02;
        letter-spacing: 0;
      }

      .sub {
        margin: 0;
        color: rgb(255 255 255 / 0.9);
        font-size: 15px;
        font-weight: 520;
        line-height: 1.42;
      }

      .chips {
        display: flex;
        gap: 7px;
        margin-top: 16px;
      }

      .chip {
        display: flex;
        height: 24px;
        align-items: center;
        padding: 0 9px;
        border-radius: 999px;
        background: rgb(255 255 255 / 0.16);
        font-size: 11px;
        font-weight: 700;
      }
    </style>
  </head>
  <body>
    <main class="tile">
      <div class="grid"></div>
      <section class="content">
        <div class="icon-wrap">
          <img src="data:image/png;base64,${icon}" alt="" />
        </div>
        <div class="copy">
          <div class="eyebrow">Chrome Extension</div>
          <h1 class="title">FreePDFEditor</h1>
          <p class="sub">Edit, annotate, merge, split, and download PDFs locally.</p>
          <div class="chips">
            <span class="chip">No signup</span>
            <span class="chip">No watermark</span>
          </div>
        </div>
      </section>
    </main>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 440, height: 280 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: outputPath, omitBackground: false });
await browser.close();
