/**
 * 記事「Code Tablet を鍵なしで貯める場所」の画像を作る（2026-12-21）。
 *
 *   node scripts/make-tablet-shots.mjs
 *
 * 元: assets/rob-run/guides/tablet/frames/f<番号>.png（運営者の動画 TABLET.mp4・30秒・バージョン 0.7.4.4084 を
 *     ffmpeg で 0.5 秒ごとに切り出したコマ。f001 が 0 秒、f<n> が (n-1)/2 秒）。
 *     名前・チャット・Windows の表示が写っているので、動画も元のコマも GitHub に上げない（コミットしない）
 * 出力: public/rob-run/guides/code-tablet/<名前>.webp（幅1280）
 * ぼかすもの: 左上のパーティの名前・チャットの欄・左下の自分の名前・Windows の表示（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/tablet/frames';
const OUT = 'public/rob-run/guides/code-tablet';

const PARTY = [0, 92, 312, 200];
const CHAT = [30, 750, 340, 905];
const NAME = [30, 965, 330, 1002];
const WINDOWS = [1490, 930, 1855, 990];
const HUD = [PARTY, CHAT, NAME, WINDOWS];

/** 出力名・コマ・ぼかす枠（[左, 上, 右, 下]） */
const SHOTS = [
  // 3秒: 持ち物の Code Tablet の説明（3/4・PRICE ~ $2.000）
  { out: 'tablet', frame: 7, blur: HUD },
  // 7秒: 地図（Loraine Hills の上の家にピン）
  { out: 'map', frame: 15, blur: [PARTY, WINDOWS] },
  // 18秒: 壁の絵（PAINTING / Steal）。はがすと裏に金庫がある
  { out: 'painting', frame: 37, blur: HUD },
  // 20.5秒: 壁の金庫（SAFE / Break）と警報の秒読み
  { out: 'safe', frame: 42, blur: HUD },
  // 25秒: 壊したあと Item filled
  { out: 'filled', frame: 51, blur: HUD },
  // 29秒: 庭のヘリとプール
  { out: 'garden', frame: 59, blur: HUD },
];

mkdirSync(OUT, { recursive: true });

async function clean(frame, blur) {
  const input = `${SRC}/f${String(frame).padStart(3, '0')}.png`;
  const layers = [];
  for (const [x0, y0, x1, y1] of blur) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(18)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  return sharp(input).composite(layers).png().toBuffer();
}

for (const s of SHOTS) {
  const flat = await clean(s.frame, s.blur);
  const info = await sharp(flat).resize({ width: 1280 }).webp({ quality: 86 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp ${info.width}x${info.height}`);
}

/*
 * 記事の一番上の画像・表紙・共有画像: 壁の金庫のコマ（20.5秒）の真ん中を切り抜く（名前・チャット・Windows の表示は枠の外）。文字は足さない
 * - hero.webp（1280×640）
 * - public/og/rob-run/code-tablet-cover.jpg（1200×630）
 */
const safe = await clean(42, HUD);
async function crop(w, h, file, fmt) {
  const cw = 1300;
  const ch = Math.round((cw * h) / w);
  const out = sharp(safe).extract({ left: 340, top: 200, width: cw, height: ch }).resize(w, h);
  await (fmt === 'jpg' ? out.jpeg({ quality: 88 }) : out.webp({ quality: 88 })).toFile(file);
  console.log(file);
}
await crop(1280, 640, `${OUT}/hero.webp`, 'webp');
await crop(1200, 630, 'public/og/rob-run/code-tablet-cover.jpg', 'jpg');
