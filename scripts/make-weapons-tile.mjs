/**
 * 武器の性能比較表の表紙の図（2026-12-14）。画像を変えたら手で実行する: node scripts/make-weapons-tile.mjs
 * make-rob-run-tiles.mjs と同じ作り（許可を得た切り抜きを、レア度の色を地に 30% 混ぜた無地のマスに置く）。
 * 武器は横に長いので、マスを横長にして3列×2段に並べる。出力: public/rob-run/tiles/weapons.png
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 960;
const H = 540;
const NIGHT_DEEP = [16, 14, 13]; // --night-deep #100e0d
const RARITY = {
  exotic: [224, 86, 78],
  legendary: [227, 192, 74],
  epic: [164, 119, 224],
  uncommon: [91, 184, 113],
};
const mix = (rgb, p = 0.3) => `rgb(${rgb.map((v, i) => Math.round(v * p + NIGHT_DEEP[i] * (1 - p))).join(',')})`;

// 上の段から: 拳銃・SMG・ライフル・散弾銃が混ざるように、レア度の高い順
const CELLS = [
  { id: 'lmg_m2', rarity: 'exotic' },
  { id: 'drm14_m1', rarity: 'legendary' },
  { id: 'vulture50_m1', rarity: 'legendary' },
  { id: 'tag12k_m1', rarity: 'legendary' },
  { id: 'jp7_m1', rarity: 'epic' },
  { id: 'kl545_m1', rarity: 'uncommon' },
];
const COLS = 3;
const CW = 250;
const CH = 130;
const GAP = 14;

const gw = COLS * CW + (COLS - 1) * GAP;
const gh = 2 * CH + GAP;
const ox = (W - gw) / 2;
const top = (H - gh) / 2 - 20;
const pos = (i) => [ox + (i % COLS) * (CW + GAP), top + Math.floor(i / COLS) * (CH + GAP)];

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
CELLS.forEach((c, i) => {
  const [x, y] = pos(i);
  svg += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="8" fill="${mix(RARITY[c.rarity])}"/>`;
});
svg += '</svg>';

const layers = await Promise.all(
  CELLS.map(async (c, i) => {
    const buf = await sharp(`public/rob-run/shipments/${c.id}.webp`)
      .resize({ width: CW - 40, height: CH - 40, fit: 'inside', kernel: 'lanczos3' })
      .png()
      .toBuffer();
    const { width, height } = await sharp(buf).metadata();
    const [x, y] = pos(i);
    return { input: buf, left: Math.round(x + (CW - width) / 2), top: Math.round(y + (CH - height) / 2) };
  }),
);
mkdirSync('public/rob-run/tiles', { recursive: true });
await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/weapons.png');
console.log('public/rob-run/tiles/weapons.png');
