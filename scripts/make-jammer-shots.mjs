/**
 * 記事「ジャマーの入手方法と使い方」の画像を作る（2026-12-18）。
 *
 *   node scripts/make-jammer-shots.mjs
 *
 * 元: assets/rob-run/guides/jammer/image.png・im２age.png（運営者のスクショ・2026-12-18・ゲーム 0.7.3.4079。1919x1079）。
 *     同じフォルダの image３.png・ima４ge.png は他の人の動画から切り出したもの。載せない（CLAUDE.md ルール8）
 *     ほかのプレイヤーの名前・自分の名前・Windows のライセンス認証の表示が写っているので、元のファイルは GitHub に上げない
 * 出力: public/rob-run/guides/jammer/<名前>.webp（幅1280）
 * ぼかすもの: チャットの発言（ほかのプレイヤーの名前）・自分の名前・Windows の表示（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/jammer';
const OUT = 'public/rob-run/guides/jammer';

const CHAT = [30, 760, 480, 810];
const NAME = [36, 966, 330, 1002];
const WINDOWS = [1490, 930, 1870, 992];

/** 出力名・元のファイル・ぼかす枠（[左, 上, 右, 下]）・切り抜き（同じ形） */
const SHOTS = [
  // ロビーの Buletti と操作盤。BULETTI SOLTEMPRA / Breach Console (0) / Available to a Criminal が出ている
  { out: 'console', src: 'image.png', blur: [CHAT, NAME, WINDOWS] },
  // 記事の一番上の画像（2026-12-18）。im２age.png から、台の上の Buletti を横長（約 2.2:1）に切り抜く。チャット・名前・操作盤は入らない
  { out: 'hero', src: 'im２age.png', blur: [], crop: [300, 150, 1650, 760] },
];

mkdirSync(OUT, { recursive: true });

for (const s of SHOTS) {
  const input = `${SRC}/${s.src}`;
  const layers = [];
  for (const [x0, y0, x1, y1] of s.blur) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(16)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  let flat = await sharp(input).composite(layers).png().toBuffer();
  if (s.crop) {
    const [l, t, r, b] = s.crop;
    flat = await sharp(flat).extract({ left: l, top: t, width: r - l, height: b - t }).png().toBuffer();
  }
  const info = await sharp(flat).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 84 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp ${info.width}x${info.height}`);
}
