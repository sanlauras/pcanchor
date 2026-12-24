/**
 * 「刑期で開放されるもの一覧」の表紙の図（2026-12-24）。node scripts/make-jail-time-tile.mjs
 * 許可を得た切り抜きをレア度の色のマスに置き、下の1本の線に必要な年数を並べる。
 * 年数は src/content/rob-run/shipments.ts の jail と同じ。出力: public/rob-run/tiles/jail-time.png
 */
import { readFileSync } from 'node:fs';
import { ImageResponse } from 'next/og.js';
import React from 'react';
import sharp from 'sharp';

const W = 960;
const H = 540;
const NIGHT_DEEP = [16, 14, 13];
const LAMP = '#d9b98c';
const RARITY = { legendary: [227, 192, 74], epic: [164, 119, 224], uncommon: [91, 184, 113] };
const mix = (rgb, p = 0.3) => `rgb(${rgb.map((v, i) => Math.round(v * p + NIGHT_DEEP[i] * (1 - p))).join(',')})`;
const h = React.createElement;

const CELLS = [
  { id: 'afak_1', rarity: 'uncommon' },
  { id: 'police_radio_1', rarity: 'epic' },
  { id: 'starh_m1', rarity: 'epic' },
  { id: 'shelving_6', rarity: 'legendary' },
  { id: 'drm14_m3', rarity: 'legendary' },
];
const src = readFileSync('src/content/rob-run/shipments.ts', 'utf8');
const years = (id) => Number(src.match(new RegExp(`S\\('${id}',.*, (\\d+)\\),`))[1]);

const CW = 160;
const GAP = 14;
const left0 = (W - (CELLS.length * CW + (CELLS.length - 1) * GAP)) / 2;
const at = (left, top, style, children, key) => h('div', { key, style: { position: 'absolute', display: 'flex', left, top, ...style } }, children);

const nodes = [];
for (const [i, c] of CELLS.entries()) {
  const x = left0 + i * (CW + GAP);
  const buf = await sharp(`public/rob-run/shipments/${c.id}.webp`)
    .resize({ width: CW - 28, height: 84, fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer();
  const m = await sharp(buf).metadata();
  nodes.push(
    at(x, 132, { width: CW, height: 118, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: mix(RARITY[c.rarity]) },
      h('img', { src: `data:image/png;base64,${buf.toString('base64')}`, width: m.width, height: m.height }), `c${i}`),
    at(x + CW / 2 - 8, 268, { width: 16, height: 16, borderRadius: 8, backgroundColor: LAMP }, null, `d${i}`),
    at(x, 290, { width: CW, justifyContent: 'center', color: '#efe8de', fontSize: 34, fontFamily: 'Dela' }, `${years(c.id).toLocaleString('en-US')}`, `y${i}`),
  );
}
nodes.unshift(at(left0 + CW / 2, 274, { width: W - 2 * left0 - CW, height: 4, backgroundColor: LAMP }, null, 'line'));

const el = h('div', { style: { position: 'relative', display: 'flex', width: W, height: H, backgroundColor: `rgb(${NIGHT_DEEP})` } }, nodes);
const fonts = [{ name: 'Dela', data: readFileSync('node_modules/.cache/og-fonts/dela-gothic-one.ttf'), weight: 400, style: 'normal' }];
const png = Buffer.from(await new ImageResponse(el, { width: W, height: H, fonts }).arrayBuffer());
await sharp(png).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/jail-time.png');
console.log('public/rob-run/tiles/jail-time.png');
