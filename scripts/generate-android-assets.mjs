import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_EMBLEM = path.join(process.cwd(), 'public', 'logo-emblem.png');
const ASSETS_DIR = path.join(process.cwd(), 'assets');

const BG_LIGHT = '#F7F0E1'; // «Древний папирус»
const BG_DARK = '#171512'; // «Камень при лампаде»
const BORDER_LIGHT = '#A67C46';
const BORDER_DARK = '#C49B66';
const INNER_LIGHT = '#D8CEBC';
const INNER_DARK = '#353029';

async function buildRoundedEmblem(size, radius) {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <rect x="0" y="0" width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#ffffff" />
    </svg>`,
  );

  return sharp(SOURCE_EMBLEM)
    .resize(size, size, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

function buildMedallionRingSvg(canvasSize, boxSize, radius, outerColor, innerColor) {
  const offset = Math.round((canvasSize - boxSize) / 2);
  const pad = 18;
  const outerOffset = offset - pad;
  const outerSize = boxSize + pad * 2;
  const outerRadius = radius + pad;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" fill="none">
      <rect x="${outerOffset}" y="${outerOffset}" width="${outerSize}" height="${outerSize}" rx="${outerRadius}" stroke="${outerColor}" stroke-width="5" stroke-opacity="0.72" />
      <rect x="${offset - 6}" y="${offset - 6}" width="${boxSize + 12}" height="${boxSize + 12}" rx="${radius + 6}" stroke="${innerColor}" stroke-width="3" stroke-opacity="0.9" />
    </svg>`,
  );
}

async function main() {
  await fs.mkdir(ASSETS_DIR, { recursive: true });

  // 1. icon-only.png (1024x1024 full-bleed mosaic ship)
  const iconOnly = await sharp(SOURCE_EMBLEM)
    .resize(1024, 1024, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fs.writeFile(path.join(ASSETS_DIR, 'icon-only.png'), iconOnly);
  console.log(`Generated assets/icon-only.png (1024x1024, ${iconOnly.length} bytes)`);

  // 2. icon-foreground.png (1024x1024 transparent with centered mosaic ship inside adaptive safe zone)
  const fgEmblem = await buildRoundedEmblem(680, 96);
  const fgRing = buildMedallionRingSvg(1024, 680, 96, BORDER_LIGHT, INNER_LIGHT);
  const iconForeground = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: fgRing, gravity: 'center' },
      { input: fgEmblem, gravity: 'center' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fs.writeFile(path.join(ASSETS_DIR, 'icon-foreground.png'), iconForeground);
  console.log(
    `Generated assets/icon-foreground.png (1024x1024, ${iconForeground.length} bytes)`,
  );

  // 3. icon-background.png (1024x1024 warm papyrus)
  const iconBackground = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: BG_LIGHT,
    },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fs.writeFile(path.join(ASSETS_DIR, 'icon-background.png'), iconBackground);
  console.log(
    `Generated assets/icon-background.png (1024x1024, ${iconBackground.length} bytes)`,
  );

  // 4. splash.png & splash-dark.png (2732x2732)
  const splashEmblem = await buildRoundedEmblem(680, 96);
  const splashLightRing = buildMedallionRingSvg(2732, 680, 96, BORDER_LIGHT, INNER_LIGHT);
  const splashDarkRing = buildMedallionRingSvg(2732, 680, 96, BORDER_DARK, INNER_DARK);

  const splashLight = await sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: BG_LIGHT,
    },
  })
    .composite([
      { input: splashLightRing, gravity: 'center' },
      { input: splashEmblem, gravity: 'center' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fs.writeFile(path.join(ASSETS_DIR, 'splash.png'), splashLight);
  console.log(`Generated assets/splash.png (2732x2732, ${splashLight.length} bytes)`);

  const splashDark = await sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: BG_DARK,
    },
  })
    .composite([
      { input: splashDarkRing, gravity: 'center' },
      { input: splashEmblem, gravity: 'center' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fs.writeFile(path.join(ASSETS_DIR, 'splash-dark.png'), splashDark);
  console.log(
    `Generated assets/splash-dark.png (2732x2732, ${splashDark.length} bytes)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
