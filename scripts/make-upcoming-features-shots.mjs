/*
 * ニュース「リーク情報まとめ」（/rob-run/news/upcoming-features）の画像。
 * 元は運営者のスクショ（2026-12-26・バージョン 0.7.4.4091）。名前・チャット・パーティーの表示が入らない範囲だけを切り抜き、
 * Windows の表示はぼかす。元の画像は GitHub に上げない
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/news/upcoming-features';
const OUT = 'public/rob-run/news/upcoming-features';
mkdirSync(OUT, { recursive: true });

// 表紙と共有画像: 倒れた画面。右下の Windows の表示だけぼかす
const mark = { left: 1490, top: 930, width: 360, height: 60 };
const patch = await sharp(`${SRC}/65.webp`).extract(mark).blur(14).toBuffer();
const wide = await sharp(`${SRC}/65.webp`)
  .composite([{ input: patch, left: mark.left, top: mark.top }])
  .png()
  .toBuffer();
await sharp(wide).extract({ left: 335, top: 230, width: 1449, height: 815 }).resize(1280).webp({ quality: 86 }).toFile(`${OUT}/cover.webp`);
await sharp(wide).extract({ left: 335, top: 284, width: 1449, height: 761 }).resize(1200, 630).jpeg({ quality: 88 }).toFile('public/og/rob-run/upcoming-features-cover.jpg');
// 本文: 残り時間が読めるように寄せる
await sharp(`${SRC}/65.webp`).extract({ left: 465, top: 225, width: 1025, height: 820 }).webp({ quality: 88 }).toFile(`${OUT}/knockout.webp`);
// バトルパスの画面
await sharp(`${SRC}/64.webp`).extract({ left: 150, top: 315, width: 1620, height: 590 }).webp({ quality: 88 }).toFile(`${OUT}/pass.webp`);
console.log('ok');
