import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_EMBLEM = path.join(process.cwd(), 'public', 'logo-emblem.png');
const ICONS_DIR = path.join(process.cwd(), 'public', 'icons');

async function main() {
  await fs.mkdir(ICONS_DIR, { recursive: true });

  const targets = [
    { name: 'favicon-64.png', size: 64 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'icon-192.png', size: 192 },
    { name: 'logo-emblem-256.png', size: 256 },
    { name: 'icon-512.png', size: 512 },
    { name: 'icon-512-maskable.png', size: 512 },
  ];

  for (const target of targets) {
    const png = await sharp(SOURCE_EMBLEM)
      .resize(target.size, target.size, {
        fit: 'cover',
        kernel: sharp.kernel.lanczos3,
      })
      .png({ compressionLevel: 9, palette: target.size <= 256, quality: 92 })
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
