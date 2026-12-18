import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS_DIR = path.join(process.cwd(), 'assets');
const PUBLIC_EMBLEM = path.join(process.cwd(), 'public', 'logo-emblem.png');

const BG_STONE = '#1C1916'; // Глубокий тёплый камень (контраст со светлой мозаикой)
const BORDER_GOLD = '#C49B66';
const INNER_STONE = '#353029';

function resolveSourceEmblem() {
  if (fs.existsSync(ASSETS_DIR)) {
    const shipSource = fs
      .readdirSync(ASSETS_DIR)
      .find((name) => /^ship-source\.(png|jpe?g|webp)$/i.test(name));
    if (shipSource) {
      return path.join(ASSETS_DIR, shipSource);
    }
  }
  return PUBLIC_EMBLEM;
}

async function buildRoundedEmblem(sourcePath, size, radius) {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <rect x="0" y="0" width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#ffffff" />
    </svg>`,
  );

  return sharp(sourcePath)
    .resize(size, size, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.45, m1: 0.5, m2: 0.2 })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

function buildMedallionRingSvg(canvasSize, boxSize, radius, strokeWidth = 6) {
  const offset = Math.round((canvasSize - boxSize) / 2);
  const pad = Math.max(8, Math.round(boxSize * 0.024));
  const outerOffset = offset - pad;
  const outerSize = boxSize + pad * 2;
  const outerRadius = radius + pad;
  const innerPad = Math.max(4, Math.round(boxSize * 0.01));

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" fill="none">
      <rect x="${outerOffset}" y="${outerOffset}" width="${outerSize}" height="${outerSize}" rx="${outerRadius}" stroke="${BORDER_GOLD}" stroke-width="${strokeWidth}" stroke-opacity="0.62" />
      <rect x="${offset - innerPad}" y="${offset - innerPad}" width="${boxSize + innerPad * 2}" height="${boxSize + innerPad * 2}" rx="${radius + innerPad}" stroke="${INNER_STONE}" stroke-width="${Math.max(3, Math.round(strokeWidth * 0.6))}" stroke-opacity="0.95" />
    </svg>`,
  );
}

async function main() {
  const sourcePath = resolveSourceEmblem();
  console.log(`Generating Android assets from: ${sourcePath}`);
  await fsp.mkdir(ASSETS_DIR, { recursive: true });

  // 1. icon-background.png (1024x1024 глубокий тёплый камень #1C1916)
  const iconBackground = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: BG_STONE,
    },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-background.png'), iconBackground);
  console.log(`Generated assets/icon-background.png (1024x1024, ${iconBackground.length} bytes)`);

  // 2. icon-foreground.png (1024x1024 прозрачный холст с безопасным отступом под Android 12+):
  // Мозаичный Корабль 520x520 (rx=84) целиком помещается в круглую и скруглённую маску 72dp
  // с аккуратным каменным полем по краям — византийская кайма не обрезается ни на одном лаунчере.
  const fgEmblemSize = 520;
  const fgRadius = 84;
  const fgEmblem = await buildRoundedEmblem(sourcePath, fgEmblemSize, fgRadius);
  const fgRing = buildMedallionRingSvg(1024, fgEmblemSize, fgRadius, 4);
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
  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-foreground.png'), iconForeground);
  console.log(`Generated assets/icon-foreground.png (1024x1024, ${iconForeground.length} bytes)`);

  // 3. icon-only.png (1024x1024 для legacy ic_launcher / ic_launcher_round / splash_icon):
  // Мозаичный Корабль 748x748 (rx=110) на тёплом камне #1C1916 — целиком вписывается в круг.
  const onlyEmblemSize = 748;
  const onlyRadius = 110;
  const onlyEmblem = await buildRoundedEmblem(sourcePath, onlyEmblemSize, onlyRadius);
  const onlyRing = buildMedallionRingSvg(1024, onlyEmblemSize, onlyRadius, 5);
  const iconOnly = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: BG_STONE,
    },
  })
    .composite([
      { input: onlyRing, gravity: 'center' },
      { input: onlyEmblem, gravity: 'center' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-only.png'), iconOnly);
  console.log(`Generated assets/icon-only.png (1024x1024, ${iconOnly.length} bytes)`);

  // 4. splash.png & splash-dark.png (2732x2732):
  // Чёткий контрастный медальон (1080x1080, rx=132) на глубоком тёплом камне #1C1916.
  const splashEmblemSize = 1080;
  const splashRadius = 132;
  const splashEmblem = await buildRoundedEmblem(
    sourcePath,
    splashEmblemSize,
    splashRadius,
  );
  const splashRing = buildMedallionRingSvg(2732, splashEmblemSize, splashRadius, 7);

  const splashBuffer = await sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: BG_STONE,
    },
  })
    .composite([
      { input: splashRing, gravity: 'center' },
      { input: splashEmblem, gravity: 'center' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await fsp.writeFile(path.join(ASSETS_DIR, 'splash.png'), splashBuffer);
  await fsp.writeFile(path.join(ASSETS_DIR, 'splash-dark.png'), splashBuffer);
  console.log(`Generated assets/splash.png & assets/splash-dark.png (2732x2732, ${splashBuffer.length} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
