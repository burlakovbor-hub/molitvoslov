import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const ICONS_DIR = path.join(PUBLIC_DIR, 'icons');
const ASSETS_DIR = path.join(process.cwd(), 'assets');
const BG_STONE = '#1C1916';

function resolveSourceEmblem() {
  if (fs.existsSync(ASSETS_DIR)) {
    const shipSource = fs
      .readdirSync(ASSETS_DIR)
      .find((name) => /^ship-source\.(png|jpe?g|webp)$/i.test(name));
    if (shipSource) {
      return path.join(ASSETS_DIR, shipSource);
    }
  }
  return path.join(PUBLIC_DIR, 'logo-emblem.png');
}

async function renderCrispSquare(sourcePath, size) {
  return sharp(sourcePath)
    .resize(size, size, {
      fit: 'cover',
      kernel: sharp.kernel.lanczos3,
    })
    .sharpen({ sigma: 0.45, m1: 0.5, m2: 0.2 })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function renderMaskableIcon(sourcePath, size) {
  const innerSize = Math.round(size * 0.78);
  const radius = Math.round(innerSize * 0.14);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${innerSize}" height="${innerSize}">
      <rect x="0" y="0" width="${innerSize}" height="${innerSize}" rx="${radius}" ry="${radius}" fill="#ffffff" />
    </svg>`,
  );

  const emblem = await sharp(sourcePath)
    .resize(innerSize, innerSize, {
      fit: 'cover',
      kernel: sharp.kernel.lanczos3,
    })
    .sharpen({ sigma: 0.45, m1: 0.5, m2: 0.2 })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BG_STONE,
    },
  })
    .composite([{ input: emblem, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  const sourcePath = resolveSourceEmblem();
  console.log(`Using emblem source: ${sourcePath}`);
  await fsp.mkdir(ICONS_DIR, { recursive: true });

  // 1. public/logo-emblem.png (512x512 crisp PNG for header and onboarding)
  const logo512 = await renderCrispSquare(sourcePath, 512);
  await fsp.writeFile(path.join(PUBLIC_DIR, 'logo-emblem.png'), logo512);
  console.log(`Generated public/logo-emblem.png (512x512, ${logo512.length} bytes)`);

  // 2. Standard web/PWA icons
  const targets = [
    { name: 'favicon-64.png', size: 64 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'icon-192.png', size: 192 },
    { name: 'logo-emblem-256.png', size: 256 },
    { name: 'icon-512.png', size: 512 },
  ];

  for (const target of targets) {
    const png = await renderCrispSquare(sourcePath, target.size);
    await fsp.writeFile(path.join(ICONS_DIR, target.name), png);
    console.log(
      `Generated public/icons/${target.name} (${target.size}x${target.size}, ${png.length} bytes)`,
    );
  }

  // 3. Maskable 512x512 icon on #1C1916 stone with safe padding
  const maskable = await renderMaskableIcon(sourcePath, 512);
  await fsp.writeFile(path.join(ICONS_DIR, 'icon-512-maskable.png'), maskable);
  console.log(
    `Generated public/icons/icon-512-maskable.png (512x512, ${maskable.length} bytes)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
