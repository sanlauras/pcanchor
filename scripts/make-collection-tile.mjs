/**
 * トップのコレクション表のタイルの図を作る（2026-12-03）。一度だけ手で実行する: node scripts/make-collection-tile.mjs
 * 許可を得たアイテムの切り抜き（public/rob-run/items）を、このサイトで作った「作業台のマット」（夜の地に方眼）に並べる。
 * 出力: public/rob-run/tiles/collection.png
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 960;
const H = 540;
const CELL = 120;
const GRID = 12;
const NIGHT_DEEP = '#0e1116';
const LINE_SOFT = '#222a34';
const LINE_STRONG = '#3a4553';
const LAMP = '#f0a33a';

// 段ごとに見栄えのする品を選ぶ（明るい色・形の分かりやすい物）
const ITEMS = [
  'pegiuet-watch', 'black-pirate-bottle', 'deity-statue', 'air-p-laptop', 'collectitoy-3-figure', 'polex-watch',
  'binoculars', 'pit-bull-bobblehead', 'skydragon-lighter', 'royal-motors-emblem', 'ztx-console', 'alon-gia-necklace',
];
const OWNED = new Set([0, 1, 2, 5, 7, 10]);

const cols = 6;
const rows = 2;
const ox = (W - cols * CELL) / 2;
const oy = (H - rows * CELL) / 2 - 20;

let grid = '';
for (let x = 0; x <= W; x += GRID) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${LINE_SOFT}" stroke-width="1"/>`;
for (let y = 0; y <= H; y += GRID) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${LINE_SOFT}" stroke-width="1"/>`;
let cells = '';
ITEMS.forEach((_, i) => {
  const x = ox + (i % cols) * CELL + 8;
  const y = oy + Math.floor(i / cols) * CELL + 8;
  const owned = OWNED.has(i);
  cells += `<rect x="${x}" y="${y}" width="${CELL - 16}" height="${CELL - 16}" rx="6" fill="${NIGHT_DEEP}" fill-opacity="0.6" stroke="${owned ? LAMP : LINE_STRONG}" stroke-width="${owned ? 3 : 2}"/>`;
});
const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${NIGHT_DEEP}"/>${grid}${cells}</svg>`);

const layers = await Promise.all(
  ITEMS.map(async (id, i) => {
    const img = sharp(`public/rob-run/items/${id}.webp`).resize({ height: 72, width: 88, fit: 'inside', kernel: 'lanczos3' });
    const buf = await (OWNED.has(i) ? img : img.ensureAlpha().modulate({ brightness: 0.55 })).png().toBuffer();
    const { width, height } = await sharp(buf).metadata();
    const cx = ox + (i % cols) * CELL + CELL / 2;
    const cy = oy + Math.floor(i / cols) * CELL + CELL / 2;
    return { input: buf, left: Math.round(cx - width / 2), top: Math.round(cy - height / 2) };
  }),
);

mkdirSync('public/rob-run/tiles', { recursive: true });
await sharp(base).composite(layers).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/collection.png');
console.log('public/rob-run/tiles/collection.png');
