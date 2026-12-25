/*
 * ガイド「警察のなり方」（/rob-run/guides/police）の画像。
 * 元は運営者のスクショ（2026-12-26・バージョン 0.7.4.4091）。
 * 名前・チャット・知らせの帯・Windows の表示が入らない範囲だけを切り抜く。元の画像は GitHub に上げない
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/police';
const OUT = 'public/rob-run/guides/police';
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  ['entrance.webp', 'entrance', { left: 330, top: 195, width: 1240, height: 698 }],
  ['duty.webp', 'duty', { left: 340, top: 195, width: 1240, height: 698 }],
  ['salary.webp', 'salary', { left: 620, top: 480, width: 680, height: 383 }],
  ['stash.webp', 'stash', { left: 620, top: 480, width: 680, height: 383 }],
  ['barter.webp', 'barter', { left: 400, top: 290, width: 1090, height: 613 }],
];
await Promise.all(SHOTS.map(([src, out, area]) => sharp(`${SRC}/${src}`).extract(area).webp({ quality: 88 }).toFile(`${OUT}/${out}.webp`)));

// 警察署の場所。札はこのサイトで書き足す
const label = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
  <rect x="438" y="348" width="118" height="42" rx="4" fill="#f0a33a"/>
  <text x="497" y="378" text-anchor="middle" font-family="Yu Gothic UI, Meiryo" font-weight="700" font-size="27" fill="#12161c">警察署</text>
</svg>`;
const map = await sharp(`${SRC}/map.png`).extract({ left: 440, top: 330, width: 960, height: 540 }).resize(1280, 720).png().toBuffer();
await sharp(map).composite([{ input: Buffer.from(label) }]).webp({ quality: 88 }).toFile(`${OUT}/map.webp`);

await sharp(`${SRC}/duty.webp`)
  .extract({ left: 340, top: 215, width: 1240, height: 651 })
  .resize(1200, 630)
  .jpeg({ quality: 88 })
  .toFile('public/og/rob-run/police-cover.jpg');
console.log('ok');
