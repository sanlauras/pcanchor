/**
 * X（旧 Twitter）のアカウントのアイコンを作る（2026-12-09）。サイトのロゴ（src/app/icon.svg の錨）と同じ形・同じ色。
 *
 *   node scripts/make-x-icon.mjs
 *
 * X のアイコンは丸く切り抜かれて小さく出るので、錨を丸の内側に余白を取って置き、線は少し太くする。
 * 地は四角いまま全面を塗る（丸の外は X が切り落とす）。公式のロゴや絵は使わない（CLAUDE.md ルール7）。
 * 出力: assets/x/icon.png（800×800。X は 400×400 以上を勧めている）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SIZE = 800;
/** 32 の座標の錨を、丸の直径の約55%の大きさにする */
const SCALE = 13.5;
/** 錨の形の真ん中（32 の座標で）。上の輪から下の弧までの中央 */
const CX = 16;
const CY = 15.3;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" fill="#12161c"/>
  <g transform="translate(${SIZE / 2 - CX * SCALE} ${SIZE / 2 - CY * SCALE}) scale(${SCALE})"
     fill="none" stroke="#f0a33a" stroke-width="3.2" stroke-linecap="square">
    <circle cx="16" cy="6.5" r="2.6"/>
    <path d="M16 9.5v17"/>
    <path d="M10.5 14h11"/>
    <path d="M5.5 18.5c0 5.5 4.6 8.2 10.5 8.2s10.5-2.7 10.5-8.2"/>
  </g>
</svg>`;

mkdirSync('assets/x', { recursive: true });
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('assets/x/icon.png');
// 丸く切り抜いたときの見え方を確かめるための見本（X には上げない）
const mask = Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${SIZE / 2}"/></svg>`);
await sharp('assets/x/icon.png')
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toFile('assets/x/icon-preview-circle.png');
console.log('assets/x/icon.png（X に上げる）・assets/x/icon-preview-circle.png（丸の見本）');
