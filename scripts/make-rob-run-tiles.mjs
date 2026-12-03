/**
 * ROB RUN のタイル（表紙）の図を作る（2026-12-03）。画像を足したり並びを変えたら手で実行する: node scripts/make-rob-run-tiles.mjs
 * 許可を得たアイテムの切り抜き（public/rob-run/items。半透明の部分は無地にしてある）を、レア度の色の無地のマスに並べる。
 * 色は globals.css の --rarity-* と同じ値を、地の色に 30% 混ぜて使う。方眼や線は入れない（2026-12-03 ユーザー指摘）。
 * 出力: public/rob-run/tiles/collection.png（コレクション表）・items.png（アイテムの売値一覧）・decoder.png（デコーダー計算）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 960;
const H = 540;
const NIGHT_DEEP = [14, 17, 22];
const LAMP = '#f0a33a';
const RARITY = {
  exotic: [224, 86, 78],
  legendary: [227, 192, 74],
  epic: [164, 119, 224],
  uncommon: [91, 184, 113],
  common: [154, 163, 174],
};
const mix = (rgb, p = 0.3) => `rgb(${rgb.map((v, i) => Math.round(v * p + NIGHT_DEEP[i] * (1 - p))).join(',')})`;

/** cells: [{ id, rarity, owned? }]。cols 列で中央に並べる */
async function tile(file, cells, { cols, cell = 120, gap = 14, oy = 0 }) {
  const rows = Math.ceil(cells.length / cols);
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const ox = (W - gw) / 2;
  const top = (H - gh) / 2 + oy;
  const pos = (i) => [ox + (i % cols) * (cell + gap), top + Math.floor(i / cols) * (cell + gap)];

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
  cells.forEach((c, i) => {
    const [x, y] = pos(i);
    svg += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="8" fill="${mix(RARITY[c.rarity])}"${
      c.owned ? ` stroke="${LAMP}" stroke-width="4"` : ''
    }/>`;
  });
  svg += '</svg>';

  const layers = await Promise.all(
    cells.map(async (c, i) => {
      let img = sharp(`public/rob-run/items/${c.id}.webp`).resize({ width: cell - 30, height: cell - 36, fit: 'inside', kernel: 'lanczos3' });
      if (c.owned === false) img = img.modulate({ brightness: 0.5, saturation: 0.5 });
      const buf = await img.png().toBuffer();
      const { width, height } = await sharp(buf).metadata();
      const [x, y] = pos(i);
      return { input: buf, left: Math.round(x + (cell - width) / 2), top: Math.round(y + (cell - height) / 2) };
    }),
  );
  mkdirSync('public/rob-run/tiles', { recursive: true });
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile(`public/rob-run/tiles/${file}`);
  console.log(`public/rob-run/tiles/${file}`);
}

// コレクション表: 集めた品（オレンジの枠）と、まだの品（暗い）を混ぜる
await tile(
  'collection.png',
  [
    { id: 'pegiuet-watch', rarity: 'uncommon', owned: true },
    { id: 'black-pirate-bottle', rarity: 'uncommon', owned: true },
    { id: 'deity-statue', rarity: 'epic', owned: true },
    { id: 'air-p-laptop', rarity: 'uncommon', owned: false },
    { id: 'collectitoy-3-figure', rarity: 'epic', owned: false },
    { id: 'polex-watch', rarity: 'legendary', owned: true },
    { id: 'binoculars', rarity: 'uncommon', owned: false },
    { id: 'pit-bull-bobblehead', rarity: 'legendary', owned: true },
    { id: 'skydragon-lighter', rarity: 'legendary', owned: false },
    { id: 'royal-motors-emblem', rarity: 'legendary', owned: false },
    { id: 'ztx-console', rarity: 'epic', owned: true },
    { id: 'alon-gia-necklace', rarity: 'uncommon', owned: false },
  ],
  { cols: 6, oy: -20 },
);

// アイテムの売値一覧: 左から高いレア度の順に、各レア度2つずつ
await tile(
  'items.png',
  [
    { id: 'yacht-key', rarity: 'exotic' },
    { id: 'gold-bar', rarity: 'legendary' },
    { id: 'g-cube-console', rarity: 'epic' },
    { id: 'crypto-wallet', rarity: 'uncommon' },
    { id: 'costume-jewelry', rarity: 'common' },
    { id: 'diamond-in-case', rarity: 'exotic' },
    { id: 'polex-watch', rarity: 'legendary' },
    { id: 'golden-cat-statue', rarity: 'epic' },
    { id: 'binoculars', rarity: 'uncommon' },
    { id: 'painting', rarity: 'common' },
  ],
  { cols: 5, oy: -20 },
);

// デコーダー計算: ユーザーがくれた図（デコーダーのアイコンが 3×4 に並んだもの・assets/rob-run/decoder-cover.png）を、
// 3列は丸ごと残し、上下の行を半分ずつ切って 16:9 にする（2026-12-03）
await sharp('assets/rob-run/decoder-cover.png')
  .extract({ left: 0, top: 23, width: 454, height: 255 })
  .resize(W, H, { kernel: 'lanczos3' })
  .png({ compressionLevel: 9 })
  .toFile('public/rob-run/tiles/decoder.png');
console.log('public/rob-run/tiles/decoder.png');
