/*
 * ガイド「初心者の始め方」（/rob-run/guides/beginner）の画像。
 * 元は運営者のスクショ（2026-12-26・バージョン 0.7.4.4091。設定の1枚だけ前に撮った 0.7.3.4079 で、赤い枠は運営者が付けた）。
 * 名前・チャット・Windows の表示が入らない範囲だけを切り抜く。元の画像は GitHub に上げない
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/beginner';
const OUT = 'public/rob-run/guides/beginner';
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  ['prison-poster.webp', 'poster', { left: 380, top: 195, width: 1280, height: 720 }],
  ['prison-toilet.webp', 'toilet', { left: 380, top: 195, width: 1280, height: 720 }],
  ['alarm.webp', 'alarm', { left: 330, top: 195, width: 1280, height: 720 }],
  ['settings-controls.png', 'vehicle-marker', { left: 24, top: 224, width: 1186, height: 606 }],
  ['keys.webp', 'keys', { left: 24, top: 224, width: 1186, height: 752 }],
];
await Promise.all(
  SHOTS.map(([src, out, area]) => sharp(`${SRC}/${src}`).extract(area).webp({ quality: 88 }).toFile(`${OUT}/${out}.webp`)),
);
await sharp(`${SRC}/alarm.webp`)
  .extract({ left: 330, top: 215, width: 1280, height: 672 })
  .resize(1200, 630)
  .jpeg({ quality: 88 })
  .toFile('public/og/rob-run/beginner-cover.jpg');
console.log('ok');
