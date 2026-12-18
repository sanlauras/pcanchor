/**
 * ニュース記事「クリスマスのアップデート」の有刺鉄線の動画を作る（2026-12-18）。
 *
 *   node scripts/make-christmas-update-video.mjs
 *
 * 元: assets/rob-run/christmas-update/barbed-wire.mp4（運営者の録画・2026-12-18 23:38・ゲーム 0.7.4.4083。1920×1080・16秒）。
 *     プレイヤー名・チャットの名前・最後のメニュー（名前・UID・サーバー）が写っているので .gitignore で GitHub に上げない
 * 出力: public/rob-run/news/christmas-update/barbed-wire.mp4（幅1280・音なし）と barbed-wire.webp（最初の絵）
 * - 最後のメニューが開く前（14.8秒）で切る
 * - ぼかすもの: 左上のバージョンの右の番号、左のチャットの欄、左下のプレイヤー名
 * ffmpeg は assets/x/video/build.mjs と同じ（pip の imageio-ffmpeg）。FFMPEG で場所を変えられる
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const FFMPEG =
  process.env.FFMPEG ??
  'C:/Users/yamasou/AppData/Roaming/Python/Python312/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe';
const SRC = 'assets/rob-run/christmas-update/barbed-wire.mp4';
const OUT = 'public/rob-run/news/christmas-update';
const END = 14.8;

/** [x, y, 幅, 高さ]（1920×1080 のとき） */
const BLUR = [
  [70, 4, 60, 16],
  [30, 755, 240, 150],
  [40, 970, 260, 30],
];

mkdirSync(OUT, { recursive: true });

const parts = [];
let last = '[0:v]';
BLUR.forEach(([x, y, w, h], i) => {
  parts.push(`[0:v]crop=${w}:${h}:${x}:${y},gblur=sigma=8:steps=3[b${i}]`);
  parts.push(`${last}[b${i}]overlay=${x}:${y}[v${i}]`);
  last = `[v${i}]`;
});
parts.push(`${last}scale=1280:-2,fps=30[out]`);

execFileSync(FFMPEG, [
  '-y', '-v', 'error', '-i', SRC, '-t', String(END),
  '-filter_complex', parts.join(';'), '-map', '[out]', '-an',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '32', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  `${OUT}/barbed-wire.mp4`,
]);
execFileSync(FFMPEG, [
  '-y', '-v', 'error', '-ss', '8', '-i', `${OUT}/barbed-wire.mp4`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80',
  `${OUT}/barbed-wire.webp`,
]);
console.log(`${OUT}/barbed-wire.mp4, ${OUT}/barbed-wire.webp`);
