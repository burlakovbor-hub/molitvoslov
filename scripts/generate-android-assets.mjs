import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ASSETS_DIR = path.join(process.cwd(), 'assets');

const BG_LIGHT = '#FAF7F2'; // «Тёплая бумага»
const BG_DARK = '#161513'; // «Ночная тишина»
const FRAME_LIGHT = '#E4DACB';
const CROSS_LIGHT = '#9A6B38'; // тёплая бронза/охра
const CROSS_DARK = '#C59B6D'; // мягкое золото для ночного сплэша

function bloomingCrossPaths(color) {
  return `
    <path d="M256 94V406" stroke="${color}" stroke-width="22" stroke-linecap="round" />
    <path d="M216 138H296" stroke="${color}" stroke-width="15" stroke-linecap="round" />
    <path d="M168 196H344" stroke="${color}" stroke-width="22" stroke-linecap="round" />
    <path d="M220 306L292 332" stroke="${color}" stroke-width="15" stroke-linecap="round" />

    <path d="M256 396C216 396 174 372 148 322" stroke="${color}" stroke-width="12" stroke-linecap="round" />
    <path d="M256 396C296 396 338 372 364 322" stroke="${color}" stroke-width="12" stroke-linecap="round" />

    <path d="M204 385C185 376 165 381 153 396C170 403 190 398 204 385Z" fill="${color}" />
    <path d="M180 364C175 345 183 327 200 318C202 337 194 355 180 364Z" fill="${color}" />
    <path d="M162 346C144 341 126 349 117 365C135 369 152 361 162 346Z" fill="${color}" />
    <path d="M148 324C133 311 128 291 135 273C150 285 156 305 148 324Z" fill="${color}" />

    <path d="M308 385C327 376 347 381 359 396C342 403 322 398 308 385Z" fill="${color}" />
    <path d="M332 364C337 345 329 327 312 318C310 337 318 355 332 364Z" fill="${color}" />
    <path d="M350 346C368 341 386 349 395 365C377 369 360 361 350 346Z" fill="${color}" />
    <path d="M364 324C379 311 384 291 377 273C362 285 356 305 364 324Z" fill="${color}" />
  `;
}

function buildIconOnlySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
    <rect width="512" height="512" fill="${BG_LIGHT}" />
    <rect x="44" y="44" width="424" height="424" rx="84" stroke="${FRAME_LIGHT}" stroke-width="4" />
    ${bloomingCrossPaths(CROSS_LIGHT)}
  </svg>`;
}

function buildIconForegroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" fill="none">
    <g transform="translate(512 512) scale(1.32) translate(-256 -256)">
      ${bloomingCrossPaths(CROSS_LIGHT)}
    </g>
  </svg>`;
}

function buildSolidBackgroundSvg(bg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
    <rect width="1024" height="1024" fill="${bg}" />
  </svg>`;
}

function buildSplashSvg(bg, crossColor) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" fill="none">
    <rect width="2732" height="2732" fill="${bg}" />
    <g transform="translate(1366 1366) scale(1.18) translate(-256 -256)">
      ${bloomingCrossPaths(crossColor)}
    </g>
  </svg>`;
}

async function renderSvgToPng(svg, size) {
  return sharp(Buffer.from(svg, 'utf-8'), { density: 300 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  await fs.mkdir(ASSETS_DIR, { recursive: true });

  const jobs = [
    { name: 'icon-only.png', svg: buildIconOnlySvg(), size: 1024 },
    { name: 'icon-foreground.png', svg: buildIconForegroundSvg(), size: 1024 },
    { name: 'icon-background.png', svg: buildSolidBackgroundSvg(BG_LIGHT), size: 1024 },
    { name: 'splash.png', svg: buildSplashSvg(BG_LIGHT, CROSS_LIGHT), size: 2732 },
    { name: 'splash-dark.png', svg: buildSplashSvg(BG_DARK, CROSS_DARK), size: 2732 },
  ];

  for (const job of jobs) {
    const buf = await renderSvgToPng(job.svg, job.size);
    const outPath = path.join(ASSETS_DIR, job.name);
    await fs.writeFile(outPath, buf);
    console.log(`Generated assets/${job.name} (${job.size}x${job.size}, ${buf.length} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
