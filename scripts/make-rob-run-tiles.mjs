/**
 * ROB RUN のタイル（表紙）の図を作る（2026-12-03）。画像を足したり並びを変えたら手で実行する: node scripts/make-rob-run-tiles.mjs
 * 許可を得たアイテムの切り抜き（public/rob-run/items。半透明の部分は無地にしてある）を、レア度の色の無地のマスに並べる。
 * 色は globals.css の --rarity-* と同じ値を、地の色に 30% 混ぜて使う。方眼や線は入れない（2026-12-03 ユーザー指摘）。
 * 出力: public/rob-run/tiles/collection.png（コレクションテーブル チェックリスト。ユーザーがくれた2枚の画像から作る）・items.png（アイテムの売値一覧）・decoder.png（デコーダー計算）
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

// コレクションテーブル チェックリスト: ユーザーがくれた2枚（ゲーム内のコレクション画面のスクショと、箱のアイコン）を組む（2026-12-03）。
// 右に画面、左下に箱を少し重ねる。箱のまわりは地の色で縁取って、画面と分ける。
  // タイルは横長に切られ、下に名前の帯が重なるので、2枚は小さめにして上寄せにする
{
  const rounded = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);
  const sh = 262;
  const sw = Math.round((483 * sh) / 356);
  const screen = await sharp('assets/rob-run/collection-cover-screen.png')
    .resize(sw, sh, { kernel: 'lanczos3' })
    .composite([{ input: rounded(sw, sh, 10), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const bs = 172;
  const ring = 8;
  const box = await sharp('assets/rob-run/collection-cover-box.png')
    .resize(bs, bs, { kernel: 'lanczos3' })
    .composite([{ input: rounded(bs, bs, 18), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const ringImg = Buffer.from(
    `<svg width="${bs + ring * 2}" height="${bs + ring * 2}"><rect width="100%" height="100%" rx="${18 + ring}" fill="rgb(${NIGHT_DEEP})"/></svg>`,
  );
  const overlap = 28;
  const bx = Math.round((W - (bs + sw - overlap)) / 2);
  const sx = bx + bs - overlap;
  const sy = 80;
  const by = sy + sh - bs - 6;
  await sharp({ create: { width: W, height: H, channels: 4, background: `rgb(${NIGHT_DEEP})` } })
    .composite([
      { input: screen, left: sx, top: sy },
      { input: ringImg, left: bx - ring, top: by - ring },
      { input: box, left: bx, top: by },
    ])
    .png({ compressionLevel: 9 })
    .toFile('public/rob-run/tiles/collection.png');
  console.log('public/rob-run/tiles/collection.png');
}
