import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ICONS_DIR = path.join(process.cwd(), 'public', 'icons');

function buildFullBleedIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <rect width="512" height="512" fill="#FAF7F2" />
  <rect x="44" y="44" width="424" height="424" rx="84" stroke="#E4DACB" stroke-width="4" />

  <path d="M256 94V406" stroke="#9A6B38" stroke-width="22" stroke-linecap="round" />
  <path d="M216 138H296" stroke="#9A6B38" stroke-width="15" stroke-linecap="round" />
  <path d="M168 196H344" stroke="#9A6B38" stroke-width="22" stroke-linecap="round" />
  <path d="M220 306L292 332" stroke="#9A6B38" stroke-width="15" stroke-linecap="round" />

  <path d="M256 396C216 396 174 372 148 322" stroke="#9A6B38" stroke-width="12" stroke-linecap="round" />
  <path d="M256 396C296 396 338 372 364 322" stroke="#9A6B38" stroke-width="12" stroke-linecap="round" />

  <path d="M204 385C185 376 165 381 153 396C170 403 190 398 204 385Z" fill="#9A6B38" />
  <path d="M180 364C175 345 183 327 200 318C202 337 194 355 180 364Z" fill="#9A6B38" />
  <path d="M162 346C144 341 126 349 117 365C135 369 152 361 162 346Z" fill="#9A6B38" />
  <path d="M148 324C133 311 128 291 135 273C150 285 156 305 148 324Z" fill="#9A6B38" />

  <path d="M308 385C327 376 347 381 359 396C342 403 322 398 308 385Z" fill="#9A6B38" />
  <path d="M332 364C337 345 329 327 312 318C310 337 318 355 332 364Z" fill="#9A6B38" />
  <path d="M350 346C368 341 386 349 395 365C377 369 360 361 350 346Z" fill="#9A6B38" />
  <path d="M364 324C379 311 384 291 377 273C362 285 356 305 364 324Z" fill="#9A6B38" />
</svg>`;
}

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });
  const svgBuffer = Buffer.from(buildFullBleedIconSvg(), 'utf-8');

  const targets = [
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
  ];

  for (const target of targets) {
    const png = await sharp(svgBuffer, { density: 300 })
      .resize(target.size, target.size)
      .png({ compressionLevel: 9 })
      .toBuffer();
    const outPath = path.join(ICONS_DIR, target.name);
    await fs.writeFile(outPath, png);
    console.log(
      `Generated ${target.name} (${target.size}x${target.size}, ${png.length} bytes)`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
