import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const ASSETS_DIR = path.join(process.cwd(), 'assets');

const BG_LIGHT = [0xfa, 0xf7, 0xf2]; // #FAF7F2 «Тёплая бумага»
const BG_DARK = [0x16, 0x15, 0x13]; // #161513 «Ночная»
const FRAME_LIGHT = [0xe4, 0xda, 0xcb]; // #E4DACB
const CROSS_LIGHT = [0x8e, 0x3b, 0x2e]; // #8E3B2E терракота/охра
const CROSS_DARK = [0xc7, 0x95, 0x5b]; // #C7955B тёплое золото для ночного сплэша

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function blendRgb(base, top, alpha) {
  const a = clamp01(alpha);
  return [
    Math.round(base[0] * (1 - a) + top[0] * a),
    Math.round(base[1] * (1 - a) + top[1] * a),
    Math.round(base[2] * (1 - a) + top[2] * a),
  ];
}

function sdRoundedBox(px, py, cx, cy, halfW, halfH, r) {
  const dx = Math.abs(px - cx) - halfW + r;
  const dy = Math.abs(py - cy) - halfH + r;
  const outDist = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  const inDist = Math.min(Math.max(dx, dy), 0);
  return outDist + inDist - r;
}

function sdCapsule(px, py, ax, ay, bx, by, radius) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const denom = bax * bax + bay * bay;
  const h = denom === 0 ? 0 : clamp01((pax * bax + pay * bay) / denom);
  return Math.hypot(pax - bax * h, pay - bay * h) - radius;
}

function sdOrthodoxCross(px, py) {
  // Координаты в нормализованной системе 512x512 (как в public/icons/icon.svg)
  const d1 = sdCapsule(px, py, 256, 116, 256, 396, 10);
  const d2 = sdCapsule(px, py, 180, 202, 332, 202, 10);
  const d3 = sdCapsule(px, py, 214, 148, 298, 148, 7);
  const d4 = sdCapsule(px, py, 220, 330, 292, 356, 7);
  return Math.min(d1, d2, d3, d4);
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodeRgbaPng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderSolidPng(size, bg) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    const idx = i * 4;
    rgba[idx] = bg[0];
    rgba[idx + 1] = bg[1];
    rgba[idx + 2] = bg[2];
    rgba[idx + 3] = 255;
  }
  return encodeRgbaPng(size, size, rgba);
}

function renderIconOnlyPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = 512 / size;
  const aa = 0.85 * scale;

  for (let y = 0; y < size; y += 1) {
    const py = (y + 0.5) * scale;
    for (let x = 0; x < size; x += 1) {
      const px = (x + 0.5) * scale;
      let rgb = BG_LIGHT;

      const frameDist =
        Math.abs(sdRoundedBox(px, py, 256, 256, 212, 212, 84)) - 2.2;
      if (frameDist < aa) {
        const alpha = clamp01((aa - frameDist) / (2 * aa));
        rgb = blendRgb(rgb, FRAME_LIGHT, alpha);
      }

      const crossDist = sdOrthodoxCross(px, py);
      if (crossDist < aa) {
        const alpha = clamp01((aa - crossDist) / (2 * aa));
        rgb = blendRgb(rgb, CROSS_LIGHT, alpha);
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = rgb[0];
      rgba[idx + 1] = rgb[1];
      rgba[idx + 2] = rgb[2];
      rgba[idx + 3] = 255;
    }
  }
  return encodeRgbaPng(size, size, rgba);
}

/**
 * Прозрачный передний слой для адаптивной иконки Android (безопасная зона ~66% центра).
 */
function renderIconForegroundPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const safeScale = 0.72;
  const scale = 512 / (size * safeScale);
  const aa = 0.85 * scale;

  for (let y = 0; y < size; y += 1) {
    const py = ((y + 0.5) - size / 2) * scale + 256;
    for (let x = 0; x < size; x += 1) {
      const px = ((x + 0.5) - size / 2) * scale + 256;

      const crossDist = sdOrthodoxCross(px, py);
      const idx = (y * size + x) * 4;
      if (crossDist < aa) {
        const alpha = clamp01((aa - crossDist) / (2 * aa));
        rgba[idx] = CROSS_LIGHT[0];
        rgba[idx + 1] = CROSS_LIGHT[1];
        rgba[idx + 2] = CROSS_LIGHT[2];
        rgba[idx + 3] = Math.round(alpha * 255);
      } else {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
      }
    }
  }
  return encodeRgbaPng(size, size, rgba);
}

/**
 * Спокойный splash-экран 2732x2732 с аккуратным крестом в центре.
 */
function renderSplashPng(size, bg, crossColor) {
  const rgba = Buffer.alloc(size * size * 4);
  // Заполняем фон
  for (let i = 0; i < size * size; i += 1) {
    const idx = i * 4;
    rgba[idx] = bg[0];
    rgba[idx + 1] = bg[1];
    rgba[idx + 2] = bg[2];
    rgba[idx + 3] = 255;
  }

  // Рисуем центральный знак в области ~560x560 в центре холста 2732x2732
  const markSize = Math.round(size * 0.22);
  const half = Math.floor(markSize / 2);
  const cx = Math.floor(size / 2);
  const cy = Math.floor(size / 2);
  const scale = 512 / markSize;
  const aa = 0.85 * scale;

  for (let dy = -half; dy < half; dy += 1) {
    const y = cy + dy;
    const py = (dy + half + 0.5) * scale;
    for (let dx = -half; dx < half; dx += 1) {
      const x = cx + dx;
      const px = (dx + half + 0.5) * scale;
      const crossDist = sdOrthodoxCross(px, py);
      if (crossDist < aa) {
        const alpha = clamp01((aa - crossDist) / (2 * aa));
        const rgb = blendRgb(bg, crossColor, alpha);
        const idx = (y * size + x) * 4;
        rgba[idx] = rgb[0];
        rgba[idx + 1] = rgb[1];
        rgba[idx + 2] = rgb[2];
      }
    }
  }

  return encodeRgbaPng(size, size, rgba);
}

async function main() {
  await fs.mkdir(ASSETS_DIR, { recursive: true });

  const files = [
    { name: 'icon-only.png', buf: renderIconOnlyPng(1024) },
    { name: 'icon-foreground.png', buf: renderIconForegroundPng(1024) },
    { name: 'icon-background.png', buf: renderSolidPng(1024, BG_LIGHT) },
    { name: 'splash.png', buf: renderSplashPng(2732, BG_LIGHT, CROSS_LIGHT) },
    { name: 'splash-dark.png', buf: renderSplashPng(2732, BG_DARK, CROSS_DARK) },
  ];

  for (const item of files) {
    const outPath = path.join(ASSETS_DIR, item.name);
    await fs.writeFile(outPath, item.buf);
    console.log(`Generated assets/${item.name} (${item.buf.length} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
