import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS_DIR = path.join(process.cwd(), 'assets');
const PUBLIC_EMBLEM = path.join(process.cwd(), 'public', 'logo-emblem.png');
const ANDROID_RES_DIR = path.join(process.cwd(), 'android', 'app', 'src', 'main', 'res');

const ICON_BG_LIGHT = '#FAF6EE'; // Тёплый светлый фон подложки иконки (без чёрной каймы)
const SPLASH_BG_STONE = '#1C1916'; // Глубокий тёплый камень — строго для загрузочного экрана
const BORDER_GOLD = '#C49B66';
const INNER_STONE = '#353029';

const MIPMAP_DENSITIES = [
  { name: 'ldpi', legacy: 36, adaptive: 81 },
  { name: 'mdpi', legacy: 48, adaptive: 108 },
  { name: 'hdpi', legacy: 72, adaptive: 162 },
  { name: 'xhdpi', legacy: 96, adaptive: 216 },
  { name: 'xxhdpi', legacy: 144, adaptive: 324 },
  { name: 'xxxhdpi', legacy: 192, adaptive: 432 },
];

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

async function buildFullBleedSquare(sourcePath, size) {
  return sharp(sourcePath)
    .resize(size, size, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function buildCircleIcon(sourcePath, size) {
  const r = size / 2;
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <circle cx="${r}" cy="${r}" r="${r}" fill="#ffffff" />
    </svg>`,
  );

  return sharp(sourcePath)
    .resize(size, size, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function buildSolidSquare(size, hex) {
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: hex,
    },
  })
    .png({ compressionLevel: 9 })
    .toBuffer();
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
  const iconsOnly = process.argv.includes('--icons-only');
  const sourcePath = resolveSourceEmblem();
  console.log(`Generating Android assets from: ${sourcePath} (iconsOnly=${iconsOnly})`);
  await fsp.mkdir(ASSETS_DIR, { recursive: true });

  // 1. Иконки в assets/ — Кораблик во всю площадь в край, без чёрной рамки,
  //    подложка — тёплый светлый #FAF6EE.
  const iconFullBleed1024 = await buildFullBleedSquare(sourcePath, 1024);
  const iconBg1024 = await buildSolidSquare(1024, ICON_BG_LIGHT);

  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-only.png'), iconFullBleed1024);
  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-foreground.png'), iconFullBleed1024);
  await fsp.writeFile(path.join(ASSETS_DIR, 'icon-background.png'), iconBg1024);
  console.log('Updated assets/icon-only.png, icon-foreground.png (full-bleed), icon-background.png (#FAF6EE)');

  // 2. Прямая генерация всех Android mipmap-* плотностей (не затрагивая drawable*/splash.png!)
  for (const d of MIPMAP_DENSITIES) {
    const dir = path.join(ANDROID_RES_DIR, `mipmap-${d.name}`);
    await fsp.mkdir(dir, { recursive: true });

    const [legacySq, legacyRound, adaptiveFg, adaptiveBg] = await Promise.all([
      buildFullBleedSquare(sourcePath, d.legacy),
      buildCircleIcon(sourcePath, d.legacy),
      buildFullBleedSquare(sourcePath, d.adaptive),
      buildSolidSquare(d.adaptive, ICON_BG_LIGHT),
    ]);

    await Promise.all([
      fsp.writeFile(path.join(dir, 'ic_launcher.png'), legacySq),
      fsp.writeFile(path.join(dir, 'ic_launcher_round.png'), legacyRound),
      fsp.writeFile(path.join(dir, 'ic_launcher_foreground.png'), adaptiveFg),
      fsp.writeFile(path.join(dir, 'ic_launcher_background.png'), adaptiveBg),
    ]);
    console.log(
      `Updated mipmap-${d.name}: legacy ${d.legacy}x${d.legacy}, adaptive ${d.adaptive}x${d.adaptive}`,
    );
  }

  if (iconsOnly) {
    console.log('Splash assets untouched (--icons-only).');
    return;
  }

  // 3. splash.png & splash-dark.png (2732x2732) на контрастном камне #1C1916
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
      background: SPLASH_BG_STONE,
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
  console.log(`Generated assets/splash.png & assets/splash-dark.png (2732x2732)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
