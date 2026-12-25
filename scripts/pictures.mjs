#!/usr/bin/env node
// Needs sharp, which the website itself does not: npm install --no-save sharp
// Makes a store's web pictures from its originals: WebP at each width the
// storefront uses (src/react/pictures.ts), named "<name>-<width>.webp".
//   node scripts/pictures.mjs <originals folder> <output folder> [--crop file.json]
// The optional JSON maps a file name to sharp options:
//   { "coat.jpg": { "as": "field-coat", "extract": {…}, "max": 1600, "quality": 78 } }
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PICTURE_WIDTHS = [480,960,1600,2400];

const [from, to] = process.argv.slice(2);
const at = process.argv.indexOf('--crop');
if (!from || !to) throw new Error('Usage: node scripts/pictures.mjs <originals> <output> [--crop file.json]');
const plan = at > 0 ? JSON.parse(fs.readFileSync(process.argv[at + 1], 'utf8')) : null;
fs.mkdirSync(to, { recursive: true });
const made = {};
for (const file of plan ? Object.keys(plan) : fs.readdirSync(from).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f))) {
  for (const spec of [plan?.[file] ?? {}].flat()) {
    const name = spec.as ?? path.parse(file).name;
    let base = sharp(path.join(from, file)).rotate();
    if (spec.extract) base = sharp(await base.extract(spec.extract).toBuffer());
    const { width: w0, height: h0 } = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
    const full = Math.min(w0, spec.max ?? PICTURE_WIDTHS.at(-1));
    // The largest copy carries a listed width when the original allows it.
    const top = PICTURE_WIDTHS.filter((w) => w <= full).at(-1) ?? full;
    for (const width of [...PICTURE_WIDTHS.filter((w) => w < top), top]) {
      await base.clone().resize({ width }).webp({ quality: spec.quality ?? 76, effort: 5 }).toFile(path.join(to, `${name}-${width}.webp`));
    }
    made[name] = { url: `/pictures/${name}-${top}.webp`, width: top, height: Math.round((h0 * top) / w0) };
  }
}
console.log(JSON.stringify(made, null, 1));
