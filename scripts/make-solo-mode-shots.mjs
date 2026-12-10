/**
 * ニュース記事「ソロ専用モード」の画像を作る（2026-12-10）。
 *
 *   node scripts/make-solo-mode-shots.mjs
 *
 * 元: assets/rob-run/solo-mode/map-solo.png（運営者のスクショ・2026-12-10・ゲーム 0.7.2.4074。1919×1075）。
 *     右下に Windows のライセンス認証の表示があるので .gitignore で GitHub に上げない
 * 出力: public/rob-run/news/solo-mode/map-solo.webp（全体・幅1280）と panel.webp（街のパネルの切り抜き）
 * ぼかすもの: Windows の表示（CLAUDE.md ルール8）。名前は映っていない
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/solo-mode/map-solo.png';
const OUT = 'public/rob-run/news/solo-mode';
const WATERMARK = [1490, 930, 1860, 990];

mkdirSync(OUT, { recursive: true });
const [x0, y0, x1, y1] = WATERMARK;
const patch = await sharp(SRC)
  .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
  .blur(14)
  .toBuffer();
const flat = await sharp(SRC).composite([{ input: patch, left: x0, top: y0 }]).toBuffer();

await sharp(flat).resize(1280).webp({ quality: 82 }).toFile(`${OUT}/map-solo.webp`);
// 街のパネル（LOOTY BAY の題から CLOSE まで）
await sharp(flat).extract({ left: 452, top: 236, width: 412, height: 596 }).webp({ quality: 88 }).toFile(`${OUT}/panel.webp`);
console.log(`${OUT}/map-solo.webp, ${OUT}/panel.webp`);
