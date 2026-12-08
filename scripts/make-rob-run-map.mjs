/**
 * 鍵と金庫の地図の、ゲーム内のマップ画像を作る（2026-12-07）。画像を差し替えたら手で実行する: node scripts/make-rob-run-map.mjs
 * 元の画像は運営者が撮ったゲーム内のマップのスクリーンショット（assets/rob-run/map/looty-bay.png。CLAUDE.md ルール8で使ってよい画像）。
 * 大きさはそのまま（1109×877）にし、webp で軽くする。地区の形と印の座標は、この画像の画素で書いている
 * （src/content/rob-run/keys.ts の DISTRICTS.shape と BUILDINGS.pin）。画像の大きさを変えたら、座標も直すこと。
 */
import sharp from 'sharp';

const src = 'assets/rob-run/map/looty-bay.png';
const out = 'public/rob-run/map/looty-bay.webp';
const { width, height } = await sharp(src).metadata();
await sharp(src).webp({ quality: 85 }).toFile(out);
console.log(`${out}: ${width}×${height}`);
