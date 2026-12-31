// Convert raster assets under public/images to WebP at the code/build level.
// Usage: node scripts/convert-images-to-webp.js [--delete-originals]
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(process.cwd(), 'public/images');
const deleteOriginals = process.argv.includes('--delete-originals');
const exts = new Set(['.png', '.jpg', '.jpeg']);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

async function main() {
  let converted = 0;
  for (const file of walk(root)) {
    const ext = path.extname(file).toLowerCase();
    if (!exts.has(ext)) continue;
    const target = file.slice(0, -ext.length) + '.webp';
    const info = await sharp(file)
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(target);
    converted += 1;
    console.log(`${path.relative(process.cwd(), target)} (${info.width}x${info.height}, ${info.size} bytes)`);
    if (deleteOriginals) fs.unlinkSync(file);
  }
  console.log(`Converted ${converted} raster asset(s) to WebP.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
