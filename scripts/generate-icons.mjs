import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const ICONS_DIR = path.join(process.cwd(), 'public', 'icons');

const BG_COLOR = [0xfa, 0xf7, 0xf2]; // #FAF7F2 «Тёплая бумага»
const FRAME_COLOR = [0xe4, 0xda, 0xcb]; // #E4DACB
const CROSS_COLOR = [0x8e, 0x3b, 0x2e]; // #8E3B2E (спокойная терракота/охра)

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
    raw[rowStart] = 0; // filter None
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

/**
 * Рендерит векторную иконку `icon.svg` в сглаженный PNG нужного размера (512x512 координаты).
 */
function renderIconPng(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = 512 / size;
  const aa = 0.85 * scale;

  for (let y = 0; y < size; y += 1) {
    const py = (y + 0.5) * scale;
    for (let x = 0; x < size; x += 1) {
      const px = (x + 0.5) * scale;

      // Внешний скруглённый прямоугольник (для корректного maskable и iOS оставляем фон ровным)
      let rgb = BG_COLOR;

      // Внутренняя рамка
      const frameDist = Math.abs(sdRoundedBox(px, py, 256, 256, 212, 212, 84)) - 2.2;
      if (frameDist < aa) {
        const alpha = clamp01((aa - frameDist) / (2 * aa));
        rgb = blendRgb(rgb, FRAME_COLOR, alpha);
      }

      // Восьмиконечный православный крест (координаты как в icon.svg)
      const d1 = sdCapsule(px, py, 256, 116, 256, 396, 10);
      const d2 = sdCapsule(px, py, 180, 202, 332, 202, 10);
      const d3 = sdCapsule(px, py, 214, 148, 298, 148, 7);
      const d4 = sdCapsule(px, py, 220, 330, 292, 356, 7);
      const crossDist = Math.min(d1, d2, d3, d4);

      if (crossDist < aa) {
        const alpha = clamp01((aa - crossDist) / (2 * aa));
        rgb = blendRgb(rgb, CROSS_COLOR, alpha);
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

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });
  const targets = [
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
  ];

  for (const target of targets) {
    const png = renderIconPng(target.size);
    const outPath = path.join(ICONS_DIR, target.name);
    await fs.writeFile(outPath, png);
    console.log(`Generated ${target.name} (${target.size}x${target.size}, ${png.length} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
