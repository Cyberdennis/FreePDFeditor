import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const outputDir = join(process.cwd(), "chrome-extension", "public", "icons");
const storeAssetDir = join(process.cwd(), "chrome-extension", "store-assets");
mkdirSync(outputDir, { recursive: true });
mkdirSync(storeAssetDir, { recursive: true });

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let index = 0; index < 8; index += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function blendPixel(buffer, width, height, x, y, color) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const offset = (y * width + x) * 4;
  const alpha = color[3] / 255;
  const inverse = 1 - alpha;
  buffer[offset] = Math.round(color[0] * alpha + buffer[offset] * inverse);
  buffer[offset + 1] = Math.round(color[1] * alpha + buffer[offset + 1] * inverse);
  buffer[offset + 2] = Math.round(color[2] * alpha + buffer[offset + 2] * inverse);
  buffer[offset + 3] = Math.round(255 * alpha + buffer[offset + 3] * inverse);
}

function fillRect(buffer, width, height, x, y, rectWidth, rectHeight, color) {
  for (let row = Math.max(0, y); row < Math.min(height, y + rectHeight); row += 1) {
    for (let col = Math.max(0, x); col < Math.min(width, x + rectWidth); col += 1) {
      blendPixel(buffer, width, height, col, row, color);
    }
  }
}

function fillRoundedRect(buffer, width, height, x, y, rectWidth, rectHeight, radius, color) {
  const x2 = x + rectWidth - 1;
  const y2 = y + rectHeight - 1;
  for (let row = Math.max(0, y); row <= Math.min(height - 1, y2); row += 1) {
    for (let col = Math.max(0, x); col <= Math.min(width - 1, x2); col += 1) {
      const nearLeft = col < x + radius;
      const nearRight = col > x2 - radius;
      const nearTop = row < y + radius;
      const nearBottom = row > y2 - radius;
      let inside = true;
      if ((nearLeft || nearRight) && (nearTop || nearBottom)) {
        const cx = nearLeft ? x + radius : x2 - radius;
        const cy = nearTop ? y + radius : y2 - radius;
        inside = (col - cx) ** 2 + (row - cy) ** 2 <= radius ** 2;
      }
      if (inside) {
        blendPixel(buffer, width, height, col, row, color);
      }
    }
  }
}

function pointInPolygon(x, y, points) {
  let inside = false;
  for (let index = 0, previous = points.length - 1; index < points.length; previous = index, index += 1) {
    const xi = points[index][0];
    const yi = points[index][1];
    const xj = points[previous][0];
    const yj = points[previous][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPolygon(buffer, width, height, points, color) {
  const minX = Math.floor(Math.min(...points.map((point) => point[0])));
  const maxX = Math.ceil(Math.max(...points.map((point) => point[0])));
  const minY = Math.floor(Math.min(...points.map((point) => point[1])));
  const maxY = Math.ceil(Math.max(...points.map((point) => point[1])));
  for (let row = Math.max(0, minY); row <= Math.min(height - 1, maxY); row += 1) {
    for (let col = Math.max(0, minX); col <= Math.min(width - 1, maxX); col += 1) {
      if (!pointInPolygon(col + 0.5, row + 0.5, points)) continue;
      blendPixel(buffer, width, height, col, row, color);
    }
  }
}

function fillCircle(buffer, width, height, centerX, centerY, radius, color) {
  for (let row = Math.max(0, centerY - radius); row <= Math.min(height - 1, centerY + radius); row += 1) {
    for (let col = Math.max(0, centerX - radius); col <= Math.min(width - 1, centerX + radius); col += 1) {
      if ((col - centerX) ** 2 + (row - centerY) ** 2 <= radius ** 2) {
        blendPixel(buffer, width, height, col, row, color);
      }
    }
  }
}

function fillBrandBackground(buffer, size) {
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const diagonal = (x + y) / (size * 2);
      const glow = Math.max(0, 1 - Math.hypot(x - size * 0.26, y - size * 0.2) / (size * 0.72));
      const start = [29, 78, 216];
      const end = [20, 184, 166];
      const offset = (y * size + x) * 4;
      buffer[offset] = Math.round(start[0] * (1 - diagonal) + end[0] * diagonal + 24 * glow);
      buffer[offset + 1] = Math.round(start[1] * (1 - diagonal) + end[1] * diagonal + 24 * glow);
      buffer[offset + 2] = Math.round(start[2] * (1 - diagonal) + end[2] * diagonal + 10 * glow);
      buffer[offset + 3] = 255;
    }
  }
}

function downsample(source, sourceSize, targetSize) {
  const scale = sourceSize / targetSize;
  const target = Buffer.alloc(targetSize * targetSize * 4);
  for (let y = 0; y < targetSize; y += 1) {
    for (let x = 0; x < targetSize; x += 1) {
      const totals = [0, 0, 0, 0];
      for (let sy = 0; sy < scale; sy += 1) {
        for (let sx = 0; sx < scale; sx += 1) {
          const offset = ((y * scale + sy) * sourceSize + x * scale + sx) * 4;
          totals[0] += source[offset];
          totals[1] += source[offset + 1];
          totals[2] += source[offset + 2];
          totals[3] += source[offset + 3];
        }
      }
      const divisor = scale * scale;
      const targetOffset = (y * targetSize + x) * 4;
      target[targetOffset] = Math.round(totals[0] / divisor);
      target[targetOffset + 1] = Math.round(totals[1] / divisor);
      target[targetOffset + 2] = Math.round(totals[2] / divisor);
      target[targetOffset + 3] = Math.round(totals[3] / divisor);
    }
  }
  return target;
}

function drawIcon(size) {
  const scale = 4;
  const canvasSize = size * scale;
  const canvas = Buffer.alloc(canvasSize * canvasSize * 4);
  const unit = canvasSize / 128;
  const px = (value) => Math.round(value * unit);

  fillBrandBackground(canvas, canvasSize);
  fillCircle(canvas, canvasSize, canvasSize, px(106), px(18), px(30), [255, 255, 255, 22]);
  fillCircle(canvas, canvasSize, canvasSize, px(14), px(102), px(42), [15, 23, 42, 26]);

  fillRoundedRect(canvas, canvasSize, canvasSize, px(28), px(18), px(76), px(91), px(8), [15, 23, 42, 54]);
  fillRoundedRect(canvas, canvasSize, canvasSize, px(23), px(13), px(76), px(91), px(7), [255, 255, 255, 255]);
  fillPolygon(
    canvas,
    canvasSize,
    canvasSize,
    [
      [px(79), px(13)],
      [px(99), px(33)],
      [px(79), px(33)]
    ],
    [219, 234, 254, 255]
  );

  fillRoundedRect(canvas, canvasSize, canvasSize, px(39), px(37), px(36), px(7), px(3), [37, 99, 235, 255]);
  fillRoundedRect(canvas, canvasSize, canvasSize, px(39), px(51), px(45), px(6), px(3), [20, 184, 166, 255]);
  fillRoundedRect(canvas, canvasSize, canvasSize, px(39), px(65), px(31), px(6), px(3), [59, 130, 246, 255]);
  fillRoundedRect(canvas, canvasSize, canvasSize, px(39), px(79), px(25), px(6), px(3), [191, 219, 254, 255]);

  fillPolygon(
    canvas,
    canvasSize,
    canvasSize,
    [
      [px(73), px(88)],
      [px(111), px(50)],
      [px(121), px(60)],
      [px(83), px(98)]
    ],
    [15, 23, 42, 255]
  );
  fillPolygon(
    canvas,
    canvasSize,
    canvasSize,
    [
      [px(111), px(50)],
      [px(117), px(44)],
      [px(127), px(54)],
      [px(121), px(60)]
    ],
    [250, 204, 21, 255]
  );
  fillPolygon(
    canvas,
    canvasSize,
    canvasSize,
    [
      [px(66), px(106)],
      [px(73), px(88)],
      [px(83), px(98)]
    ],
    [255, 255, 255, 255]
  );

  fillPolygon(
    canvas,
    canvasSize,
    canvasSize,
    [
      [px(67), px(106)],
      [px(69), px(100)],
      [px(73), px(104)]
    ],
    [15, 23, 42, 255]
  );

  return downsample(canvas, canvasSize, size);
}

function writePng(size, filePath) {
  const rgba = drawIcon(size);
  const pixels = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    pixels[rowStart] = 0;
    rgba.copy(pixels, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const header = Buffer.from("\x89PNG\r\n\x1a\n", "binary");
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const png = Buffer.concat([
    header,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0))
  ]);
  writeFileSync(filePath, png);
}

for (const size of [16, 32, 48, 128]) {
  writePng(size, join(outputDir, `icon-${size}.png`));
}

writePng(128, join(storeAssetDir, "store-icon-128.png"));
