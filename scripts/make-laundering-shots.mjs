/*
 * ガイド「資金洗浄のやり方」（/rob-run/guides/laundering）の画像。
 * 元は口座の記事と同じ運営者のスクショ（2026-12-15・バージョン 0.7.3.4079）。
 * 名前・チャット・Windows の表示が入らない範囲だけを切り抜く。元の画像は GitHub に上げない
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/bank-account/4image.png';
const OUT = 'public/rob-run/guides/laundering';
mkdirSync(OUT, { recursive: true });

await sharp(SRC).extract({ left: 480, top: 125, width: 1120, height: 630 }).webp({ quality: 90 }).toFile(`${OUT}/desk.webp`);
await sharp(SRC)
  .extract({ left: 480, top: 130, width: 1120, height: 588 })
  .resize(1200, 630)
  .jpeg({ quality: 88 })
  .toFile('public/og/rob-run/laundering-cover.jpg');
console.log('ok');
