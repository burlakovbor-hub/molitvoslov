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
  const pad = Math.round(boxSize * 0.026);
  const outerOffset = offset - pad;
  const outerSize = boxSize + pad * 2;
  const outerRadius = radius + pad;
  const innerPad = Math.max(6, Math.round(boxSize * 0.01));
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" fill="none">
      <rect x="${outerOffset}" y="${outerOffset}" width="${outerSize}" height="${outerSize}" rx="${outerRadius}" stroke="${outerColor}" stroke-width="7" stroke-opacity="0.72" />
      <rect x="${offset - innerPad}" y="${offset - innerPad}" width="${boxSize + innerPad * 2}" height="${boxSize + innerPad * 2}" rx="${radius + innerPad}" stroke="${innerColor}" stroke-width="4" stroke-opacity="0.9" />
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

  // 2. icon-foreground.png (1024x1024 crisp full-bleed mosaic ship):
  // Paired with a 12% inset in mipmap-anydpi-v26/ic_launcher.xml so the mosaic
  // completely fills the 72dp adaptive mask edge-to-edge (82dp total with parallax bleed)
  // while keeping the entire ship inside the 66dp safe circle with zero empty margins.
  await fs.writeFile(path.join(ASSETS_DIR, 'icon-foreground.png'), iconOnly);
  console.log(
    `Generated assets/icon-foreground.png (1024x1024, ${iconOnly.length} bytes)`,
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

  // 4. splash.png & splash-dark.png (2732x2732):
  // Prominent, well-proportioned medallion (~1040px on 2732px canvas) centered cleanly
  // on warm papyrus (#F7F0E1) and night stone (#171512) without distortion or tiny shrinkage.
  const splashEmblemSize = 1040;
  const splashRadius = 156;
  const splashEmblem = await buildRoundedEmblem(splashEmblemSize, splashRadius);
  const splashLightRing = buildMedallionRingSvg(
    2732,
    splashEmblemSize,
    splashRadius,
    BORDER_LIGHT,
    INNER_LIGHT,
  );
  const splashDarkRing = buildMedallionRingSvg(
    2732,
    splashEmblemSize,
    splashRadius,
    BORDER_DARK,
    INNER_DARK,
  );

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
