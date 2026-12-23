/**
 * ニュース「有料の VIP パスのリーク」の、VIP Room の扉などの画像を作る（2026-12-23）。
 *
 *   node scripts/make-vip-room-shots.mjs
 *
 * 元: assets/rob-run/guides/vip-room/frames/（運営者の動画3本・2026-12-23・バージョン 0.7.4.4087 を 0.5 秒ごとに切り出したコマ）。
 *     名前・チャット・Windows の表示が写っているので GitHub に上げない（コミットしない）
 * 出力: public/rob-run/news/vip-pass-leak/<名前>.webp（1280×720）
 * 名前・チャット・Windows の表示が枠に入らない範囲を、拡大も縮小もせずに切り抜く（ぼかしは要らない）
 */
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/vip-room/frames';
const OUT = 'public/rob-run/news/vip-pass-leak';

/** 出力名・コマ・切り抜く左上 */
const SHOTS = [
  ['door', '08-16', 400, 190],
  ['door-map', '08-03', 60, 205],
  ['office', '17-17', 400, 190],
  ['van', '00-14', 400, 190],
];

for (const [out, frame, left, top] of SHOTS) {
  await sharp(`${SRC}/${frame}.png`)
    .extract({ left, top, width: 1280, height: 720 })
    .webp({ quality: 86 })
    .toFile(`${OUT}/${out}.webp`);
  console.log(`${OUT}/${out}.webp`);
}
