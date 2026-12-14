/**
 * 記事「クラン戦のやり方」の画像を作る（2026-12-15）。
 *
 *   node scripts/make-clan-war-shots.mjs
 *
 * 元: assets/rob-run/guides/clan-war/ の運営者のスクショ（2026-12-15・ゲーム 0.7.3.4079）。
 *     名前と Windows の表示が写っているので .gitignore で GitHub に上げない
 * 出力: public/rob-run/guides/clan-war/{map-zoom,sign,business,countdown}.webp
 * ぼかすもの: 自分の名前・チャット・Windows の表示（CLAUDE.md ルール8）。business は名前の入らない帯だけを切り抜く
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/clan-war';
const OUT = 'public/rob-run/guides/clan-war';

const WINDOWS = [1490, 930, 1870, 992];
const NAME = [36, 966, 330, 1002];
const CHAT = [30, 758, 300, 902];

mkdirSync(OUT, { recursive: true });

/** 枠をぼかした画像（PNG のバッファ） */
async function blurred(input, boxes) {
  const layers = [];
  for (const [x0, y0, x1, y1] of boxes) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(16)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  return sharp(input).composite(layers).png().toBuffer();
}

// 地図を拡大したところ（Sunny Beach。お店のロゴが出る）。名前は写っていない
await sharp(`${SRC}/map-zoom.png`).webp({ quality: 86 }).toFile(`${OUT}/map-zoom.webp`);

// お店の前の SMALL BUSINESS PROPERTY の看板と鞄の印
await sharp(await blurred(`${SRC}/sign.webp`, [WINDOWS, NAME, CHAT]))
  .resize(1280)
  .webp({ quality: 84 })
  .toFile(`${OUT}/sign.webp`);

// 看板を調べたときの CONTROL OVER BUSINESSES の画面（真ん中の帯だけ）
await sharp(`${SRC}/business.webp`)
  .extract({ left: 0, top: 290, width: 1919, height: 548 })
  .resize(1280)
  .webp({ quality: 86 })
  .toFile(`${OUT}/business.webp`);

// 攻め始める直前のカウントダウン（運営者の友人が撮影し、使うことの許可をもらった。342×232 と小さいので大きさはそのまま）
await sharp(`${SRC}/countdown.png`).webp({ quality: 90 }).toFile(`${OUT}/countdown.webp`);

console.log(`${OUT}/map-zoom.webp, sign.webp, business.webp, countdown.webp`);
