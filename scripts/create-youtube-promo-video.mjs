import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const storeDir = join(process.cwd(), "chrome-extension", "store-assets");
const outDir = join(storeDir, "video");
const outputPath = join(outDir, "freepdfeditor-youtube-promo.webm");

mkdirSync(outDir, { recursive: true });

const asset = (name) => readFileSync(join(storeDir, name)).toString("base64");
const screenshot = (name) => readFileSync(join(storeDir, "screenshots", name)).toString("base64");

const html = `<!doctype html>
<html>
  <body style="margin:0;background:#06142d">
    <canvas id="video" width="1920" height="1080"></canvas>
    <script>
      const W = 1920;
      const H = 1080;
      const FPS = 30;
      const DURATION = 22;
      const canvas = document.getElementById("video");
      const ctx = canvas.getContext("2d");
      const images = {};
      const sources = {
        icon: "data:image/png;base64,${asset("store-icon-128.png")}",
        tile: "data:image/png;base64,${asset("marquee-promo-tile-1400x560.png")}",
        upload: "data:image/png;base64,${screenshot("01-upload-screen.png")}",
        editor: "data:image/png;base64,${screenshot("02-editor-workspace.png")}",
        annotate: "data:image/png;base64,${screenshot("03-annotation-tools.png")}"
      };

      function loadImage(src) {
        return new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.src = src;
        });
      }

      function ease(value) {
        return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
      }

      function clamp(value, min = 0, max = 1) {
        return Math.max(min, Math.min(max, value));
      }

      function roundedRect(x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + width, y, x + width, y + height, radius);
        ctx.arcTo(x + width, y + height, x, y + height, radius);
        ctx.arcTo(x, y + height, x, y, radius);
        ctx.arcTo(x, y, x + width, y, radius);
        ctx.closePath();
      }

      function fillRound(x, y, width, height, radius, fill) {
        roundedRect(x, y, width, height, radius);
        ctx.fillStyle = fill;
        ctx.fill();
      }

      function text(value, x, y, size, weight = 700, color = "#fff", maxWidth) {
        ctx.fillStyle = color;
        ctx.font = weight + " " + size + "px Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillText(value, x, y, maxWidth);
      }

      function wrap(value, x, y, maxWidth, lineHeight, size, weight = 600, color = "rgba(255,255,255,.9)") {
        ctx.font = weight + " " + size + "px Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillStyle = color;
        const words = value.split(" ");
        let line = "";
        for (const word of words) {
          const test = line ? line + " " + word : word;
          if (ctx.measureText(test).width > maxWidth && line) {
            ctx.fillText(line, x, y);
            y += lineHeight;
            line = word;
          } else {
            line = test;
          }
        }
        if (line) ctx.fillText(line, x, y);
      }

      function bg(t) {
        const gradient = ctx.createLinearGradient(0, 0, W, H);
        gradient.addColorStop(0, "#1d4ed8");
        gradient.addColorStop(0.48, "#2563eb");
        gradient.addColorStop(1, "#14b8a6");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, W, H);

        ctx.globalAlpha = 0.12;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        for (let x = -80 + (t * 12) % 48; x < W; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = -80 + (t * 10) % 48; y < H; y += 48) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        ctx.fillStyle = "rgba(255,255,255,.16)";
        ctx.beginPath();
        ctx.arc(160, 80, 420, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(15,23,42,.18)";
        ctx.beginPath();
        ctx.arc(1740, 930, 460, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawScreenshot(image, x, y, width, height, alpha = 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = "rgba(15,23,42,.34)";
        ctx.shadowBlur = 50;
        ctx.shadowOffsetY = 24;
        fillRound(x, y, width, height, 34, "#ffffff");
        ctx.clip();
        ctx.drawImage(image, x, y, width, height);
        ctx.restore();
      }

      function drawPill(label, x, y, width) {
        fillRound(x, y, width, 58, 29, "rgba(255,255,255,.18)");
        text(label, x + 26, y + 38, 23, 760, "#fff");
      }

      function drawFrame(frame) {
        const t = frame / FPS;
        bg(t);

        if (t < 5.2) {
          const p = ease(clamp(t / 1.2));
          const iconSize = 230;
          ctx.save();
          ctx.translate(260, 260 - 40 * (1 - p));
          ctx.globalAlpha = p;
          fillRound(0, 0, 320, 320, 74, "rgba(255,255,255,.18)");
          ctx.drawImage(images.icon, 45, 45, iconSize, iconSize);
          ctx.restore();

          ctx.globalAlpha = p;
          fillRound(650, 250, 244, 54, 27, "rgba(255,255,255,.18)");
          text("Chrome Extension", 682, 286, 24, 800);
          text("FreePDFEditor", 650, 420, 98, 880);
          wrap("Edit, annotate, merge, split, and download PDF files locally in Chrome.", 655, 492, 830, 50, 36, 700);
          ctx.globalAlpha = 1;
        } else if (t < 10.2) {
          const p = ease(clamp((t - 5.2) / 1));
          drawScreenshot(images.upload, 160 - 80 * (1 - p), 170, 820, 512, p);
          ctx.globalAlpha = p;
          text("Start with any PDF", 1060, 300, 66, 850);
          wrap("Drop a file into the editor. No account, no watermark, no server upload.", 1065, 380, 620, 46, 32, 650);
          drawPill("Private by design", 1065, 520, 250);
          drawPill("Up to 100 MB", 1335, 520, 220);
          ctx.globalAlpha = 1;
        } else if (t < 15.8) {
          const p = ease(clamp((t - 10.2) / 1));
          drawScreenshot(images.editor, 110, 150, 960, 600, p);
          ctx.globalAlpha = p;
          text("Edit fast", 1150, 280, 76, 850);
          wrap("Use the toolbar to add text, signatures, shapes, comments, images, and page numbers.", 1155, 365, 600, 45, 31, 650);
          drawPill("Toolbar", 1155, 535, 150);
          drawPill("Download", 1325, 535, 170);
          ctx.globalAlpha = 1;
        } else if (t < 20.8) {
          const p = ease(clamp((t - 15.8) / 1));
          drawScreenshot(images.annotate, 116 - 70 * (1 - p), 150, 960, 600, p);
          ctx.globalAlpha = p;
          text("Annotate clearly", 1145, 280, 68, 850);
          wrap("Highlight important text, add notes, and export the finished PDF from the browser.", 1150, 365, 610, 45, 31, 650);
          drawPill("Highlights", 1150, 535, 170);
          drawPill("Text notes", 1340, 535, 170);
          ctx.globalAlpha = 1;
        } else {
          const p = ease(clamp((t - 20.8) / 0.9));
          ctx.globalAlpha = p;
          ctx.drawImage(images.icon, 250, 330, 170, 170);
          text("FreePDFEditor", 480, 395, 90, 880);
          wrap("Install the Chrome extension and edit PDFs locally.", 488, 465, 820, 48, 36, 700);
          fillRound(490, 555, 360, 66, 33, "#ffffff");
          text("Available for Chrome", 532, 599, 28, 850, "#1d4ed8");
          ctx.globalAlpha = 1;
        }
      }

      async function record() {
        for (const [key, source] of Object.entries(sources)) {
          images[key] = await loadImage(source);
        }

        const stream = canvas.captureStream(FPS);
        const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : "video/webm;codecs=vp8";
        const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 9000000 });
        let chunkCount = 0;
        recorder.ondataavailable = async (event) => {
          if (!event.data.size) return;
          const arrayBuffer = await event.data.arrayBuffer();
          const bytes = Array.from(new Uint8Array(arrayBuffer));
          await window.saveVideoChunk(bytes);
          chunkCount += 1;
        };
        const done = new Promise((resolve) => {
          recorder.onstop = resolve;
        });
        recorder.start(1000);

        for (let frame = 0; frame < FPS * DURATION; frame += 1) {
          drawFrame(frame);
          await new Promise((resolve) => setTimeout(resolve, 1000 / FPS));
        }

        recorder.stop();
        await done;
        return chunkCount;
      }
    </script>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const chunks = [];
await page.exposeFunction("saveVideoChunk", (bytes) => {
  chunks.push(Buffer.from(bytes));
});
await page.setContent(html, { waitUntil: "load" });
const chunkCount = await page.evaluate("record()");
writeFileSync(outputPath, Buffer.concat(chunks));
await browser.close();

console.log(`${outputPath} (${chunkCount} chunks)`);
